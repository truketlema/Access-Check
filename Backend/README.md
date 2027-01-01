# AccessCheck API

The Django REST API owns accounts, scan history, violations, reports, and dashboard data. Long-running scans are queued through Celery and Redis; the worker calls the isolated Playwright scanner.

## Local stack

From the repository root:

1. Copy `.env.example` to `.env` and replace the development secrets.
2. Run `docker compose up --build`.
3. Open `http://localhost:3000`; the API health endpoint is `http://localhost:8000/api/health/`.

The API defaults to SQLite when `DATABASE_URL` is unset, which is useful for local unit tests. The compose stack uses PostgreSQL.

The scanner performs URL, DNS, and redirect checks as defense in depth. Production deployment must additionally enforce scanner egress rules at the network layer to block loopback, private, link-local, reserved, and cloud metadata address ranges. The scanner should not share a network with the database or Redis.
