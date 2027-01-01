import re

RULES = {
    "image-alt": {
        "category": "Images",
        "criterion": "1.1.1",
        "level": "A",
        "recommendation": "Provide concise alt text for informative images, or alt=\"\" for decorative images.",
    },
    "color-contrast": {
        "category": "Contrast",
        "criterion": "1.4.3",
        "level": "AA",
        "recommendation": "Adjust foreground or background colors to meet the required contrast ratio.",
    },
    "label": {
        "category": "Forms",
        "criterion": "1.3.1",
        "level": "A",
        "recommendation": "Associate each form control with a visible label or accessible name.",
    },
    "button-name": {
        "category": "Navigation",
        "criterion": "4.1.2",
        "level": "A",
        "recommendation": "Give each button a concise accessible name describing its action.",
    },
    "link-name": {
        "category": "Navigation",
        "criterion": "2.4.4",
        "level": "A",
        "recommendation": "Give each link meaningful text that identifies its destination or purpose.",
    },
    "aria-valid-attr-value": {
        "category": "ARIA",
        "criterion": "4.1.2",
        "level": "A",
        "recommendation": "Use valid ARIA values and ensure referenced element IDs exist.",
    },
    "heading-order": {
        "category": "Structure",
        "criterion": "1.3.1",
        "level": "A",
        "recommendation": "Use a logical heading hierarchy without skipping levels.",
    },
    "html-has-lang": {
        "category": "Structure",
        "criterion": "3.1.1",
        "level": "A",
        "recommendation": "Set the document language with a valid lang attribute on the html element.",
    },
    "landmark-one-main": {
        "category": "Structure",
        "criterion": "1.3.1",
        "level": "A",
        "recommendation": "Provide one main landmark around the page's primary content.",
    },
}

IMPACT_MAP = {
    "critical": "critical",
    "serious": "serious",
    "moderate": "moderate",
    "minor": "minor",
}


def criterion_from_tags(tags):
    for tag in tags:
        match = re.fullmatch(r"wcag(\d)(\d)(\d)", tag)
        if match:
            return ".".join(match.groups())
    return ""


def save_violations(scan, results):
    from api.models import AffectedNode, Recommendation, Violation

    for item in results.get("violations", []):
        rule_id = str(item.get("id", "unknown"))[:120]
        rule = RULES.get(rule_id, {})
        impact = IMPACT_MAP.get(item.get("impact"), "moderate")
        tags = item.get("tags") or []
        criterion = rule.get("criterion") or criterion_from_tags(tags)
        level = rule.get("level") or ("AAA" if "wcag2aaa" in tags else "AA" if "wcag2aa" in tags else "A")
        violation = Violation.objects.create(
            scan=scan,
            rule_id=rule_id,
            title=str(item.get("help") or rule_id)[:500],
            description=str(item.get("description") or item.get("help") or ""),
            severity=impact,
            wcag_criterion=criterion,
            wcag_level=level,
            category=rule.get("category", "Structure"),
        )
        for node in item.get("nodes") or []:
            target = node.get("target") or []
            AffectedNode.objects.create(
                violation=violation,
                target=" ".join(target) if isinstance(target, list) else str(target),
                html_snippet=str(node.get("html") or ""),
                failure_summary=str(node.get("failureSummary") or ""),
            )
        Recommendation.objects.create(
            violation=violation,
            summary=rule.get("recommendation", "Review the affected element and follow the linked accessibility guidance."),
            documentation_url=str(item.get("helpUrl") or ""),
        )
