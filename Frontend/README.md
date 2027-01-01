# AccessCheck frontend

This is the Next.js frontend for AccessCheck. For the complete application, including the Django API, PostgreSQL database, Redis queue, and isolated browser scanner, follow the setup instructions in the [repository README](../README.md).

To run the UI by itself, install dependencies with `npm ci` and start the development server with `npm run dev`. The API base URL can be set with `NEXT_PUBLIC_API_BASE_URL`; it defaults to `http://localhost:8000/api`.

The frontend requires the backend services for registration, sign-in, and scans. It does not provide a demo account or mock scan history; a new account starts with an empty history.
