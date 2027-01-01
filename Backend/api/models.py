import uuid

from django.conf import settings
from django.db import models


class Profile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="profile"
    )
    role = models.CharField(max_length=120, default="Web Developer")
    organization = models.CharField(max_length=180, default="Independent")
    avatar_url = models.URLField(blank=True, default="")
    preferences = models.JSONField(
        default=dict,
        blank=True,
    )


class Website(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    url = models.URLField(max_length=2048)
    domain = models.CharField(max_length=253, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["user", "url"], name="unique_user_website_url")
        ]
        ordering = ["domain"]


class Scan(models.Model):
    class Status(models.TextChoices):
        QUEUED = "queued", "Queued"
        RUNNING = "running", "Running"
        COMPLETED = "completed", "Completed"
        FAILED = "failed", "Failed"

    class WcagTarget(models.TextChoices):
        A = "A", "A"
        AA = "AA", "AA"
        AAA = "AAA", "AAA"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    website = models.ForeignKey(Website, on_delete=models.CASCADE, related_name="scans")
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.QUEUED)
    wcag_target = models.CharField(max_length=3, choices=WcagTarget.choices, default=WcagTarget.AA)
    page_title = models.CharField(max_length=500, blank=True, default="")
    scanned_at = models.DateTimeField(auto_now_add=True)
    duration_ms = models.PositiveIntegerField(default=0)
    score = models.PositiveSmallIntegerField(default=0)
    critical_penalty = models.FloatField(default=0)
    serious_penalty = models.FloatField(default=0)
    moderate_penalty = models.FloatField(default=0)
    minor_penalty = models.FloatField(default=0)
    passed_checks = models.PositiveIntegerField(default=0)
    incomplete_checks = models.PositiveIntegerField(default=0)
    error_message = models.CharField(max_length=500, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["user", "-created_at"])]


class Violation(models.Model):
    class Severity(models.TextChoices):
        CRITICAL = "critical", "Critical"
        SERIOUS = "serious", "Serious"
        MODERATE = "moderate", "Moderate"
        MINOR = "minor", "Minor"

    class Status(models.TextChoices):
        OPEN = "open", "Open"
        FIXED = "fixed", "Fixed"
        REVIEW = "review", "Review"

    class Category(models.TextChoices):
        IMAGES = "Images", "Images"
        CONTRAST = "Contrast", "Contrast"
        FORMS = "Forms", "Forms"
        ARIA = "ARIA", "ARIA"
        NAVIGATION = "Navigation", "Navigation"
        STRUCTURE = "Structure", "Structure"

    scan = models.ForeignKey(Scan, on_delete=models.CASCADE, related_name="violations")
    rule_id = models.CharField(max_length=120)
    title = models.CharField(max_length=500)
    description = models.TextField()
    severity = models.CharField(max_length=12, choices=Severity.choices)
    wcag_criterion = models.CharField(max_length=20, blank=True, default="")
    wcag_level = models.CharField(max_length=3, choices=Scan.WcagTarget.choices, default="A")
    category = models.CharField(max_length=24, choices=Category.choices, default="Structure")
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.OPEN)

    class Meta:
        ordering = ["severity", "rule_id"]
        constraints = [
            models.UniqueConstraint(fields=["scan", "rule_id"], name="unique_scan_rule_violation")
        ]


class AffectedNode(models.Model):
    violation = models.ForeignKey(Violation, on_delete=models.CASCADE, related_name="nodes")
    target = models.TextField()
    html_snippet = models.TextField(blank=True, default="")
    failure_summary = models.TextField(blank=True, default="")


class Recommendation(models.Model):
    violation = models.ForeignKey(
        Violation, on_delete=models.CASCADE, related_name="recommendations"
    )
    summary = models.TextField()
    steps = models.JSONField(default=list, blank=True)
    before_html = models.TextField(blank=True, default="")
    after_html = models.TextField(blank=True, default="")
    documentation_url = models.URLField(blank=True, default="")


class Report(models.Model):
    scan = models.OneToOneField(Scan, on_delete=models.CASCADE, related_name="report")
    generated_at = models.DateTimeField(auto_now_add=True)
