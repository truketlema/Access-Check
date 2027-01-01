import ipaddress
from urllib.parse import urlsplit, urlunsplit

import dns.exception
import dns.resolver
from rest_framework.exceptions import ValidationError


def _public_ip(value):
    try:
        address = ipaddress.ip_address(value)
    except ValueError as error:
        raise ValidationError({"url": "The website host could not be resolved safely."}) from error
    return address.is_global


def validate_public_url(raw_url):
    if not isinstance(raw_url, str) or not raw_url.strip():
        raise ValidationError({"url": "Enter a public website URL."})

    candidate = raw_url.strip()
    if "://" not in candidate:
        candidate = f"https://{candidate}"
    try:
        parsed = urlsplit(candidate)
        port = parsed.port
    except ValueError as error:
        raise ValidationError({"url": "Enter a valid http:// or https:// URL."}) from error

    if parsed.scheme.lower() not in {"http", "https"}:
        raise ValidationError({"url": "Only http:// and https:// URLs can be scanned."})
    if parsed.username or parsed.password:
        raise ValidationError({"url": "URLs containing usernames or passwords are not allowed."})
    if not parsed.hostname or "." not in parsed.hostname or parsed.hostname.endswith("."):
        raise ValidationError({"url": "Enter a complete public domain name."})
    expected_port = 443 if parsed.scheme.lower() == "https" else 80
    if port is not None and port != expected_port:
        raise ValidationError({"url": "Only standard HTTP and HTTPS ports can be scanned."})

    try:
        hostname = parsed.hostname.encode("idna").decode("ascii").lower()
    except UnicodeError as error:
        raise ValidationError({"url": "Enter a valid public domain name."}) from error
    try:
        address = ipaddress.ip_address(hostname.strip("[]"))
    except ValueError:
        address = None
    if address is not None:
        if not address.is_global:
            raise ValidationError({"url": "Private and reserved network addresses cannot be scanned."})
        addresses = [str(address)]
    else:
        resolver = dns.resolver.Resolver()
        resolver.lifetime = 3
        addresses = []
        for record_type in ("A", "AAAA"):
            try:
                answers = resolver.resolve(hostname, record_type, lifetime=3)
                addresses.extend(answer.address for answer in answers)
            except dns.resolver.NXDOMAIN as error:
                raise ValidationError(
                    {"url": "The website host does not resolve to a public address."}
                ) from error
            except dns.resolver.NoAnswer:
                continue
            except (dns.exception.Timeout, dns.resolver.NoNameservers) as error:
                raise ValidationError(
                    {"url": "The website host could not be resolved safely."}
                ) from error
        if not addresses:
            raise ValidationError({"url": "The website host does not resolve to a public address."})
        if not all(_public_ip(item) for item in addresses):
            raise ValidationError({"url": "Private and reserved network addresses cannot be scanned."})

    normalized = urlunsplit(
        (
            parsed.scheme.lower(),
            hostname if port is None else f"{hostname}:{port}",
            parsed.path or "/",
            parsed.query,
            "",
        )
    )
    domain = hostname.removeprefix("www.")
    return {"url": normalized, "domain": domain}
