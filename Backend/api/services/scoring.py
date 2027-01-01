SEVERITY_WEIGHTS = {
    "critical": 12,
    "serious": 7,
    "moderate": 4,
    "minor": 1.5,
}


def apply_scan_results(scan, results):
    violations = results.get("violations", [])
    scan.passed_checks = len(results.get("passes", []))
    scan.incomplete_checks = len(results.get("incomplete", []))
    scan.page_title = results.get("pageTitle", "")[:500]
    scan.duration_ms = max(0, int(results.get("durationMs", 0)))
    scan.status = scan.Status.COMPLETED
    scan.error_message = ""
    scan.save()
    recalculate_scan(scan)


def recalculate_scan(scan):
    penalties = {severity: 0.0 for severity in SEVERITY_WEIGHTS}
    violations = scan.violations.prefetch_related("nodes").all()
    for violation in violations:
        if violation.status == "fixed":
            continue
        severity = violation.severity
        if severity not in penalties:
            severity = "moderate"
        node_count = len(violation.nodes.all())
        node_factor = min(2.2, 1 + max(0, node_count - 1) * 0.25)
        penalties[severity] += SEVERITY_WEIGHTS[severity] * node_factor

    scan.score = max(0, min(100, round(100 - sum(penalties.values()))))
    scan.critical_penalty = round(penalties["critical"], 1)
    scan.serious_penalty = round(penalties["serious"], 1)
    scan.moderate_penalty = round(penalties["moderate"], 1)
    scan.minor_penalty = round(penalties["minor"], 1)
    scan.save(
        update_fields=[
            "score",
            "critical_penalty",
            "serious_penalty",
            "moderate_penalty",
            "minor_penalty",
        ]
    )

