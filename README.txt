# Manesh Gowda | Student portfolio

BCA Cybersecurity, Kristu Jayanti University, second semester, 2026.

## Run locally with Node.js 24 and npm

1. Open this folder in a terminal and run `npm ci --ignore-scripts` once.
2. Run `npm start` and open http://127.0.0.1:3080. Windows users can instead double-click Start.cmd for installation and startup.
3. Submit a test message. Stop the server with Ctrl+C, then run `npm run messages` to list local messages. Restart with `npm start`.
4. Run `npm test` for validation and storage tests in an isolated, in-memory PostgreSQL database.

Local storage defaults to embedded PostgreSQL (PGlite) in .pgdata. Only one process can open that directory at a time. Keep the directory private and back it up with the server stopped. Local submissions do not send email.

## Optional standalone PostgreSQL

Create a dedicated database and a role with permission to create tables there. Set DATABASE_URL in your local environment to a PostgreSQL connection URI for that database before starting the app or listing messages. The app uses node-postgres (pg) when DATABASE_URL is set. It creates the messages table automatically. Never commit credentials. Each database stores its own submissions. Switching connections does not copy rows.

## Hosted version

Cloudflare Workers uses build.mjs and a separate D1 binding named DB. The Worker attempts email forwarding through Resend. Configure PORTFOLIO_INBOX and a sending-only RESEND_API_KEY as encrypted Worker secrets. The default test sender can only send to the Resend account email. For production configure RESEND_FROM with a sender on a verified domain. Saving a message does not guarantee email delivery. Local PostgreSQL is independent of the hosted database.

## Customize

Open Edit-profile.html, select index.html, edit the profile and replace index.html with the downloaded copy. Opening index.html directly previews the design only.
