# AccessCheck

AccessCheck is a web accessibility auditing platform. The first release keeps the existing Next.js interface and adds a Django REST API, PostgreSQL storage, and an isolated Playwright/axe-core scanner.

## Run with Docker Compose

Prerequisites: Docker Engine and the Docker Compose v2 plugin.

1. Copy `.env.example` to `.env`.
2. Edit `.env` and replace the placeholder values for `DJANGO_SECRET_KEY`, `POSTGRES_PASSWORD`, and `SCANNER_TOKEN` with unique secrets. Keep `DJANGO_DEBUG=true` only for local development. Do not commit `.env`.
3. Build and start the services:

   ```sh
   docker compose up --build
   ```

   Add `-d` to run in the background: `docker compose up --build -d`.
4. Open the app at `http://localhost:3000`. Check API health at `http://localhost:8000/api/health/`.

Compose starts these services:

- `frontend` — Next.js app, published on port 3000.
- `backend` — Django API, published on port 8000. It applies database migrations at startup.
- `db` — PostgreSQL database, persisted in the `postgres_data` volume.
- `redis` — Celery message broker.
- `scan-worker` — processes queued accessibility scans.
- `scanner` — isolated Playwright/axe service; it is not published to the host.

Useful commands from the repository root:

```sh
docker compose ps
docker compose logs -f frontend backend scan-worker scanner
docker compose down
```

`docker compose down` keeps the database volume. `docker compose down --volumes` also deletes it and its stored data.

The scanner is isolated from the database and Redis networks and validates DNS results and every browser request. Production deployments must also enforce outbound network filtering to block private, loopback, link-local, reserved, and cloud metadata destinations; application URL checks alone cannot eliminate DNS rebinding risks.

Automated results use the WCAG tags supported by the pinned axe-core version. axe-core 4.10.3 exposes WCAG 2.2 AA tags, but not 2.2 A or AAA tags, so scans do not cover every success criterion at those levels and are not a conformance certification. Combine them with manual evaluation.

## Project layout

- `Frontend/` — Next.js UI. Registration, sign-in, and scan history use the backend; no demo account or mock scan history is provided.
- `Backend/` — Django REST Framework, authentication, PostgreSQL models, reports, dashboard, and Celery jobs.
- `Scanner/` — Node.js worker that runs Playwright and axe-core.

See [Backend/README.md](./Backend/README.md) for API notes.
