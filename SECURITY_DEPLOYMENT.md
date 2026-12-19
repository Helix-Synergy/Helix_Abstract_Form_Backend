# Abstract backend security deployment

Configure these backend-host values:

- `MONGO_URI`: production MongoDB connection string.
- `JWT_SECRET`: strong secret (at least 32 characters). For the Helix admin dashboard integration, this must be exactly the same value configured in the Backend-Code service that issues the two-hour admin-dashboard JWT.
- `ADMIN_API_KEY`: optional server-to-server fallback key; keep it only on trusted server infrastructure.

The `GET /api/forms/all` endpoint accepts the short-lived bearer JWT issued by Backend-Code's `POST /api/admin/login`, or the legacy `x-admin-key` / `X-Admin-Api-Key` header when `ADMIN_API_KEY` is configured. Never place `ADMIN_API_KEY` or `JWT_SECRET` in a frontend `VITE_*` variable or browser bundle.

The dashboard must send the returned login token in `Authorization: Bearer <token>`. The dashboard password is held only in the Backend-Code hosting environment as `ADMIN_DASHBOARD_PASSWORD`; it is never embedded in frontend code.
