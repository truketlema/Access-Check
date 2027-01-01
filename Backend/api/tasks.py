import logging

import requests
from celery import shared_task
from django.conf import settings
from django.db import transaction

from api.models import Report, Scan
from api.services.rule_catalog import save_violations
from api.services.scoring import apply_scan_results

logger = logging.getLogger(__name__)


@shared_task
def run_accessibility_scan(scan_id):
    try:
        scan = Scan.objects.select_related("website").get(pk=scan_id)
    except Scan.DoesNotExist:
        logger.error("Scan %s disappeared before its worker task ran.", scan_id)
        return

    if scan.status != Scan.Status.QUEUED:
        return

    scan.status = Scan.Status.RUNNING
    scan.save(update_fields=["status"])
    try:
        if not settings.SCANNER_TOKEN:
            raise RuntimeError("SCANNER_TOKEN is not configured.")
        response = requests.post(
            settings.SCANNER_URL,
            json={"url": scan.website.url, "wcagTarget": scan.wcag_target},
            headers={"Authorization": f"Bearer {settings.SCANNER_TOKEN}"},
            timeout=(5, 50),
        )
        response.raise_for_status()
        results = response.json()
        if not isinstance(results.get("violations"), list):
            raise ValueError("Scanner returned an invalid violations payload.")

        with transaction.atomic():
            scan = Scan.objects.select_for_update().get(pk=scan_id)
            save_violations(scan, results)
            apply_scan_results(scan, results)
            Report.objects.get_or_create(scan=scan)
    except (requests.RequestException, ValueError, RuntimeError):
        logger.exception("Accessibility scan %s failed.", scan_id)
        Scan.objects.filter(pk=scan_id).update(
            status=Scan.Status.FAILED,
            error_message="The scan could not finish. Check that the target is publicly reachable and try again.",
        )
    except Exception:
        logger.exception("Unexpected error while processing accessibility scan %s.", scan_id)
        Scan.objects.filter(pk=scan_id).update(
            status=Scan.Status.FAILED,
            error_message="An unexpected scanning error occurred. Please try again later.",
        )
        raise
