# PlayVault Offline Backup

This ZIP is a point-in-time copy of the public website shell and local static assets from the matching PlayVault release.

## Run locally
1. Extract the ZIP into a folder.
2. Open a terminal in that folder.
3. Run `python -m http.server 8000`.
4. Open `http://127.0.0.1:8000/` in a modern browser.

Service workers require localhost or HTTPS; opening index.html directly with file:// does not enable the offline cache.

## Offline limits
This archive preserves static pages and local UI assets. Authentication, account data, chat delivery, cloud sync, AI services, payments, subscription validation, notifications, and other server-backed features still require internet. No private user data, credentials, or payment details are included.

For the best offline experience, open the live site once while online so its service worker can cache the shell and same-origin assets. Android uses the WebView cache as a best-effort fallback; Android may clear cached content under storage pressure.
