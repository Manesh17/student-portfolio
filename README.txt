# Manesh Gowda | Student portfolio

BCA Cybersecurity, Kristu Jayanti University, second semester, 2026.

This single-page portfolio uses HTML, CSS and JavaScript. An animated Canvas illustration can be paused. A Node.js server handles contact submissions and saves them in SQLite.

## Run locally

1. Install Node.js 24 and open a terminal in the project folder.
2. Run `node server.mjs`. No npm packages are required.
3. Open http://127.0.0.1:3080 in a browser. On Windows, Start.cmd combines steps 2 and 3.
4. Stop the server with Ctrl+C.

Opening index.html directly previews the layout only. The contact form requires the server.

## Review the project

- Use the navigation links, pause the animation and open Project details.
- Submit a test message using student@example.org. In a second terminal in the same folder, run `node server.mjs --messages` to confirm the saved row. This does not send email.
- Run `node --test test.mjs` to check the request handler against an isolated in-memory database.
- Keep portfolio.sqlite private. Git ignores local database files.

## Customize

Open Edit-profile.html, choose index.html, edit the profile and replace index.html with the downloaded copy. Refresh the website to see the changes.

## Optional hosting

For a Cloudflare Worker, run `node build.mjs` and deploy dist/server/index.js with a D1 database bound as DB. Hosted submissions are separate from local messages. Static hosting alone cannot run the contact API.
