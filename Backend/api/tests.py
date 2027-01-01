from unittest.mock import patch

from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient

from api.models import Scan, Website


class AuthenticationApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_registration_hashes_password_and_returns_profile(self):
        response = self.client.post(
            "/api/auth/register/",
            {
                "name": "Ada Lovelace",
                "email": "ada@example.org",
                "password": "S0mething-Random!927",
                "organization": "Analytical Engines",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        user = User.objects.get(email="ada@example.org")
        self.assertTrue(user.check_password("S0mething-Random!927"))
        self.assertNotEqual(user.password, "S0mething-Random!927")
        self.assertEqual(response.data["user"]["name"], "Ada Lovelace")
        self.assertEqual(response.data["user"]["organization"], "Analytical Engines")

    def test_private_scan_urls_are_rejected(self):
        user = User.objects.create_user(
            username="scan@example.org", email="scan@example.org", password="Safe-password-123!"
        )
        self.client.force_authenticate(user=user)

        response = self.client.post(
            "/api/scans/",
            {"url": "http://127.0.0.1", "wcagTarget": "AA"},
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("url", response.data)
        self.assertEqual(Scan.objects.count(), 0)

    def test_scan_creation_queues_scan_and_keeps_ownership(self):
        user = User.objects.create_user(
            username="owner@example.org", email="owner@example.org", password="Safe-password-123!"
        )
        self.client.force_authenticate(user=user)

        with (
            patch("api.views.validate_public_url", return_value={
                "url": "https://example.org/",
                "domain": "example.org",
            }),
            patch("api.views.enqueue_scan") as enqueue_scan,
            self.captureOnCommitCallbacks(execute=True),
        ):
            response = self.client.post(
                "/api/scans/",
                {"url": "https://example.org", "wcagTarget": "AA"},
                format="json",
            )

        self.assertEqual(response.status_code, 202)
        self.assertEqual(response.data["status"], "queued")
        scan = Scan.objects.get()
        self.assertEqual(scan.user, user)
        enqueue_scan.assert_called_once_with(str(scan.pk))

    def test_scan_history_requires_authentication(self):
        response = self.client.get("/api/scans/")

        self.assertEqual(response.status_code, 401)

    def test_login_issues_tokens_for_registered_email(self):
        user = User.objects.create_user(
            username="login@example.org",
            email="login@example.org",
            password="S0mething-Random!927",
            first_name="Lin",
        )

        response = self.client.post(
            "/api/auth/login/",
            {"email": user.email, "password": "S0mething-Random!927"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["access"])
        self.assertTrue(response.data["refresh"])
        self.assertEqual(response.data["user"]["name"], "Lin")

    def test_scan_detail_is_private_to_owning_user(self):
        owner = User.objects.create_user(
            username="owner@example.org", email="owner@example.org", password="Safe-password-123!"
        )
        other_user = User.objects.create_user(
            username="other@example.org", email="other@example.org", password="Safe-password-123!"
        )
        website = Website.objects.create(user=owner, url="https://example.org/", domain="example.org")
        scan = Scan.objects.create(user=owner, website=website)
        self.client.force_authenticate(user=other_user)

        response = self.client.get(f"/api/scans/{scan.pk}/")

        self.assertEqual(response.status_code, 404)

    def test_marking_violation_fixed_recalculates_score(self):
        user = User.objects.create_user(
            username="fix@example.org", email="fix@example.org", password="Safe-password-123!"
        )
        website = Website.objects.create(user=user, url="https://example.org/", domain="example.org")
        scan = Scan.objects.create(
            user=user,
            website=website,
            status=Scan.Status.COMPLETED,
            score=88,
            serious_penalty=12,
        )
        from api.models import AffectedNode, Violation

        violation = Violation.objects.create(
            scan=scan,
            rule_id="image-alt",
            title="Missing alternative text",
            description="Add alt text.",
            severity=Violation.Severity.SERIOUS,
        )
        AffectedNode.objects.create(violation=violation, target="img.hero")
        self.client.force_authenticate(user=user)

        response = self.client.patch(
            f"/api/scans/{scan.pk}/violations/{violation.pk}/",
            {"status": "fixed"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["score"], 100)
        self.assertEqual(response.data["violations"][0]["status"], "fixed")
