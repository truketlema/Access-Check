import csv
import json
import logging
from collections import defaultdict
from html import escape

from django.contrib.auth import authenticate
from django.db import transaction
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework import generics, permissions, status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from api.models import Scan, Violation, Website
from api.serializers import (
    LoginSerializer,
    ProfileUpdateSerializer,
    RegisterSerializer,
    ScanSerializer,
    UserSerializer,
    ensure_profile,
)
from api.services.url_safety import validate_public_url
from api.services.scoring import recalculate_scan
from api.tasks import run_accessibility_scan

logger = logging.getLogger(__name__)


def token_response(user, http_status=status.HTTP_200_OK):
    refresh = RefreshToken.for_user(user)
    return Response(
        {
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "user": UserSerializer(user).data,
        },
        status=http_status,
    )


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_scope = "register"

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return token_response(user, status.HTTP_201_CREATED)


class HealthView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response({"status": "ok"})


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_scope = "auth"

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"].strip().lower()
        user = authenticate(
            request,
            username=email,
            password=serializer.validated_data["password"],
        )
        if user is None or not user.is_active:
            raise ValidationError({"detail": "Email or password is incorrect."})
        ensure_profile(user)
        return token_response(user)


class LogoutView(APIView):
    def post(self, request):
        refresh_value = request.data.get("refresh")
        if not refresh_value:
            raise ValidationError({"refresh": "A refresh token is required."})
        try:
            RefreshToken(refresh_value).blacklist()
        except TokenError as error:
            logger.info("Rejected invalid refresh token during logout.")
            raise ValidationError({"refresh": "The refresh token is invalid or expired."}) from error
        return Response(status=status.HTTP_204_NO_CONTENT)


class CurrentUserView(APIView):
    def get(self, request):
        ensure_profile(request.user)
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        serializer = ProfileUpdateSerializer(
            request.user, data=request.data, partial=True, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(UserSerializer(user).data)


class ScanListCreateView(generics.ListAPIView):
    serializer_class = ScanSerializer
    throttle_scope = "scan"

    def get_queryset(self):
        return (
            Scan.objects.filter(user=self.request.user)
            .select_related("website")
            .prefetch_related("violations__nodes", "violations__recommendations")
        )

    def post(self, request):
        raw_url = request.data.get("url")
        safe_url = validate_public_url(raw_url)
        target = str(request.data.get("wcagTarget", "AA")).upper()
        if target not in Scan.WcagTarget.values:
            raise ValidationError({"wcagTarget": "Choose WCAG level A, AA, or AAA."})

        website, _ = Website.objects.get_or_create(
            user=request.user,
            url=safe_url["url"],
            defaults={"domain": safe_url["domain"]},
        )
        scan = Scan.objects.create(
            user=request.user,
            website=website,
            wcag_target=target,
        )
        transaction.on_commit(lambda: enqueue_scan(str(scan.pk)))
        return Response(ScanSerializer(scan).data, status=status.HTTP_202_ACCEPTED)


def enqueue_scan(scan_id):
    try:
        run_accessibility_scan.delay(scan_id)
    except Exception:
        logger.exception("Unable to queue accessibility scan %s.", scan_id)
        Scan.objects.filter(pk=scan_id).update(
            status=Scan.Status.FAILED,
            error_message="The scan could not be queued. Please try again later.",
        )


class ScanDetailView(generics.RetrieveDestroyAPIView):
    serializer_class = ScanSerializer

    def get_queryset(self):
        return (
            Scan.objects.filter(user=self.request.user)
            .select_related("website")
            .prefetch_related("violations__nodes", "violations__recommendations")
        )


class ScanViolationListView(APIView):
    def get(self, request, pk):
        scan = get_object_or_404(Scan, pk=pk, user=request.user)
        violations = scan.violations.prefetch_related("nodes", "recommendations").all()
        from api.serializers import ViolationSerializer

        return Response(ViolationSerializer(violations, many=True).data)


class ViolationStatusView(APIView):
    def patch(self, request, pk, violation_id):
        scan = get_object_or_404(Scan, pk=pk, user=request.user)
        violation = get_object_or_404(Violation, scan=scan, pk=violation_id)
        new_status = request.data.get("status")
        if new_status not in Violation.Status.values:
            raise ValidationError({"status": "Choose open, fixed, or review."})
        violation.status = new_status
        violation.save(update_fields=["status"])
        recalculate_scan(scan)
        return Response(ScanSerializer(scan).data)


class DashboardView(APIView):
    def get(self, request):
        scans = list(
            Scan.objects.filter(user=request.user)
            .select_related("website")
            .prefetch_related("violations__nodes")
            .order_by("-created_at")
        )
        completed = [scan for scan in scans if scan.status == Scan.Status.COMPLETED]
        by_domain = defaultdict(list)
        for scan in completed:
            by_domain[scan.website.domain].append(scan)

        websites = []
        latest_per_site = []
        for domain, site_scans in by_domain.items():
            latest = site_scans[0]
            previous = site_scans[1] if len(site_scans) > 1 else None
            latest_per_site.append(latest)
            counts = _scan_counts(latest)
            websites.append(
                {
                    "domain": domain,
                    "latestUrl": latest.website.url,
                    "latestScore": latest.score,
                    "previousScore": previous.score if previous else None,
                    "totalScans": len(site_scans),
                    "latestViolations": counts["total"],
                    "lastScannedAt": latest.created_at,
                }
            )

        severity_totals = {severity: 0 for severity in Violation.Severity.values}
        total_violations = 0
        for scan in latest_per_site:
            for violation in scan.violations.all():
                severity_totals[violation.severity] += 1
                total_violations += 1

        trend_points = [
            {
                "label": scan.created_at.strftime("%b %d, %Y").replace(" 0", " "),
                "date": scan.created_at,
                "score": scan.score,
                "violations": scan.violations.count(),
                "domain": scan.website.domain,
            }
            for scan in reversed(completed)
        ]
        return Response(
            {
                "totalWebsites": len(websites),
                "totalScans": len(completed),
                "latestScore": completed[0].score if completed else None,
                "averageScore": round(
                    sum(scan.score for scan in latest_per_site) / len(latest_per_site)
                )
                if latest_per_site
                else 0,
                "totalViolations": total_violations,
                "severityTotals": severity_totals,
                "trendPoints": trend_points,
                "recentScans": ScanSerializer(scans[:6], many=True).data,
                "websites": websites,
            }
        )


def get_owned_scan(request, scan_id):
    return get_object_or_404(
        Scan.objects.filter(user=request.user)
        .select_related("website")
        .prefetch_related("violations__nodes", "violations__recommendations"),
        pk=scan_id,
    )


class ReportView(APIView):
    def get(self, request, pk):
        scan = get_owned_scan(request, pk)
        if scan.status != Scan.Status.COMPLETED:
            raise ValidationError({"detail": "A report is available after the scan completes."})
        return Response({"id": str(scan.pk), "scan": ScanSerializer(scan).data})


class ReportDownloadView(APIView):
    def get(self, request, pk):
        scan = get_owned_scan(request, pk)
        if scan.status != Scan.Status.COMPLETED:
            raise ValidationError({"detail": "A report is available after the scan completes."})
        output_format = request.query_params.get("format", "html").lower()
        if output_format not in {"html", "json", "csv"}:
            raise ValidationError({"format": "Choose html, json, or csv."})
        data = ScanSerializer(scan).data
        filename = f"accesscheck-{scan.website.domain}-{scan.pk}"
        if output_format == "json":
            response = HttpResponse(json.dumps(data, indent=2), content_type="application/json")
            response["Content-Disposition"] = f'attachment; filename="{filename}.json"'
            return response
        if output_format == "csv":
            response = HttpResponse(content_type="text/csv; charset=utf-8")
            response["Content-Disposition"] = f'attachment; filename="{filename}.csv"'
            writer = csv.writer(response)
            writer.writerow(["URL", "Scan date", "Score", "Rule", "Severity", "WCAG", "Description"])
            for violation in data["violations"]:
                writer.writerow(
                    [
                        data["url"],
                        data["scannedAt"],
                        data["score"],
                        violation["ruleId"],
                        violation["severity"],
                        violation["wcagCriterion"],
                        violation["description"],
                    ]
                )
            return response

        rows = "".join(
            "<tr><td>{}</td><td>{}</td><td>{}</td><td>{}</td></tr>".format(
                escape(item["severity"]),
                escape(item["ruleId"]),
                escape(item["title"]),
                escape(item["description"]),
            )
            for item in data["violations"]
        )
        document = (
            "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><title>AccessCheck report</title>"
            "<h1>Accessibility report</h1><p>{}</p><p>Score: {}/100 · {} violations</p>"
            "<table><thead><tr><th>Severity</th><th>Rule</th><th>Issue</th><th>Description</th>"
            "</tr></thead><tbody>{}</tbody></table></html>"
        ).format(escape(data["url"]), data["score"], data["counts"]["total"], rows)
        response = HttpResponse(document, content_type="text/html; charset=utf-8")
        response["Content-Disposition"] = f'attachment; filename="{filename}.html"'
        return response


def _scan_counts(scan):
    counts = {
        "total": 0,
        "critical": 0,
        "serious": 0,
        "moderate": 0,
        "minor": 0,
        "nodes": 0,
    }
    for violation in scan.violations.all():
        counts["total"] += 1
        counts[violation.severity] += 1
        counts["nodes"] += violation.nodes.count()
    return counts
