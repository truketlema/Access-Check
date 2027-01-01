from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from api.models import AffectedNode, Profile, Recommendation, Scan, Violation

DEFAULT_PREFERENCES = {
    "defaultWcagTarget": "AA",
    "defaultReportFormat": "html",
    "includeMinorByDefault": True,
}


def ensure_profile(user):
    profile, _ = Profile.objects.get_or_create(user=user)
    return profile


class UserSerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()
    name = serializers.SerializerMethodField()
    role = serializers.SerializerMethodField()
    organization = serializers.SerializerMethodField()
    avatarUrl = serializers.SerializerMethodField()
    joinedAt = serializers.DateTimeField(source="date_joined", read_only=True)
    preferences = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "name",
            "email",
            "role",
            "organization",
            "avatarUrl",
            "joinedAt",
            "preferences",
        ]

    def get_id(self, user):
        return str(user.pk)

    def get_name(self, user):
        return user.get_full_name() or user.email or user.username

    def get_role(self, user):
        return ensure_profile(user).role

    def get_organization(self, user):
        return ensure_profile(user).organization

    def get_avatarUrl(self, user):
        return ensure_profile(user).avatar_url

    def get_preferences(self, user):
        return {**DEFAULT_PREFERENCES, **ensure_profile(user).preferences}


class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField(min_length=2, max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    role = serializers.CharField(max_length=120, required=False, default="Web Developer")
    organization = serializers.CharField(
        max_length=180, required=False, allow_blank=True, default="Independent"
    )

    def validate_name(self, value):
        if len(value.strip()) < 2:
            raise serializers.ValidationError("Enter your full name.")
        return value.strip()

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        name = validated_data.pop("name").strip()
        email = validated_data.pop("email")
        password = validated_data.pop("password")
        first_name, _, last_name = name.partition(" ")
        user = User.objects.create_user(
            username=email,
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name,
        )
        Profile.objects.create(
            user=user,
            role=validated_data.get("role", "Web Developer").strip() or "Web Developer",
            organization=validated_data.get("organization", "").strip() or "Independent",
            preferences=DEFAULT_PREFERENCES.copy(),
        )
        return user


class ProfileUpdateSerializer(serializers.Serializer):
    name = serializers.CharField(min_length=2, max_length=150, required=False)
    email = serializers.EmailField(required=False)
    role = serializers.CharField(max_length=120, required=False)
    organization = serializers.CharField(max_length=180, required=False)
    preferences = serializers.DictField(required=False)

    def validate_name(self, value):
        if len(value.strip()) < 2:
            raise serializers.ValidationError("Enter your full name.")
        return value.strip()

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(email__iexact=value).exclude(pk=self.context["request"].user.pk).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def validate_preferences(self, value):
        allowed = {
            "defaultWcagTarget": ("A", "AA", "AAA"),
            "defaultReportFormat": ("html", "json", "csv"),
            "includeMinorByDefault": (True, False),
        }
        for key, accepted in allowed.items():
            if key in value and not any(
                type(value[key]) is type(option) and value[key] == option for option in accepted
            ):
                raise serializers.ValidationError({key: "Unsupported preference value."})
        return value

    def update(self, user, validated_data):
        profile = ensure_profile(user)
        if "name" in validated_data:
            first_name, _, last_name = validated_data["name"].strip().partition(" ")
            user.first_name = first_name
            user.last_name = last_name
        if "email" in validated_data:
            user.email = validated_data["email"]
            user.username = validated_data["email"]
        if "role" in validated_data:
            profile.role = validated_data["role"]
        if "organization" in validated_data:
            profile.organization = validated_data["organization"]
        if "preferences" in validated_data:
            profile.preferences = {**DEFAULT_PREFERENCES, **profile.preferences, **validated_data["preferences"]}
        user.save()
        profile.save()
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)


class NodeSerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()
    htmlSnippet = serializers.CharField(source="html_snippet")
    failureSummary = serializers.CharField(source="failure_summary")

    class Meta:
        model = AffectedNode
        fields = ["id", "target", "htmlSnippet", "failureSummary"]

    def get_id(self, node):
        return str(node.pk)


class RecommendationSerializer(serializers.ModelSerializer):
    documentationUrl = serializers.URLField(source="documentation_url")
    beforeHtml = serializers.CharField(source="before_html")
    afterHtml = serializers.CharField(source="after_html")

    class Meta:
        model = Recommendation
        fields = ["summary", "steps", "beforeHtml", "afterHtml", "documentationUrl"]


class ViolationSerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()
    scanId = serializers.UUIDField(source="scan_id")
    ruleId = serializers.CharField(source="rule_id")
    wcagCriterion = serializers.CharField(source="wcag_criterion")
    wcagLevel = serializers.CharField(source="wcag_level")
    nodes = NodeSerializer(many=True, read_only=True)
    recommendations = RecommendationSerializer(many=True, read_only=True)

    class Meta:
        model = Violation
        fields = [
            "id",
            "scanId",
            "ruleId",
            "title",
            "description",
            "severity",
            "wcagCriterion",
            "wcagLevel",
            "category",
            "status",
            "nodes",
            "recommendations",
        ]

    def get_id(self, violation):
        return str(violation.pk)


class ScanSerializer(serializers.ModelSerializer):
    websiteId = serializers.SerializerMethodField()
    url = serializers.CharField(source="website.url", read_only=True)
    domain = serializers.CharField(source="website.domain", read_only=True)
    pageTitle = serializers.CharField(source="page_title", read_only=True)
    scannedAt = serializers.DateTimeField(source="created_at", read_only=True)
    durationMs = serializers.IntegerField(source="duration_ms", read_only=True)
    wcagTarget = serializers.CharField(source="wcag_target", read_only=True)
    errorMessage = serializers.CharField(source="error_message", read_only=True)
    scoreBreakdown = serializers.SerializerMethodField()
    counts = serializers.SerializerMethodField()
    violations = ViolationSerializer(many=True, read_only=True)

    class Meta:
        model = Scan
        fields = [
            "id",
            "websiteId",
            "url",
            "domain",
            "pageTitle",
            "scannedAt",
            "durationMs",
            "status",
            "errorMessage",
            "wcagTarget",
            "score",
            "scoreBreakdown",
            "counts",
            "violations",
        ]

    def get_websiteId(self, scan):
        return str(scan.website_id)

    def get_scoreBreakdown(self, scan):
        return {
            "score": scan.score,
            "criticalPenalty": scan.critical_penalty,
            "seriousPenalty": scan.serious_penalty,
            "moderatePenalty": scan.moderate_penalty,
            "minorPenalty": scan.minor_penalty,
            "passedChecks": scan.passed_checks,
            "incompleteChecks": scan.incomplete_checks,
        }

    def get_counts(self, scan):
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
            counts["nodes"] += len(violation.nodes.all())
        return counts
