# PlayVault Security Operations
Audit snapshot: 2026-12-18 (extended web-threat and frontend review).

## Completed
- Hardened search_path on 12 SECURITY DEFINER functions (migration 20261218000100).
- Revoked PUBLIC/anon execution from 16 sensitive RPCs; preserved authenticated access and internal identity/ownership/MFA checks (migration 20261218120138).
- Verified 43 public SECURITY DEFINER functions: 0 executable by anon; 16 by authenticated.
- 19 RLS/no-policy tables have no anon/authenticated grants; both Storage buckets are private.
- Moderation webhook secret is in Vault and read by its DB trigger; verification is service_role-only. Telegram webhook checks Telegram's secret-token header.
- Auth audit monitoring now alerts on admin sign-ins, repeated sign-up attempts, bursts of 10 or more sign-ups in 10 minutes, and sensitive account/MFA changes (migration 20261218121149).
- Login form now adds honeypot, minimum interaction time, a 4-second client cooldown, and a local limit of 5 attempts per 10 minutes. These browser checks are friction only, not a server-side security boundary.
- GitHub security alert workflow now watches workflow/configuration, Supabase, SQL, JS/TS, package manifests, index.html, and security documentation changes. It retries the Supabase alert three times and creates/reuses a GitHub issue if the primary notification cannot be confirmed.
- Escaped dynamic game catalog fields before HTML insertion. CodeQL passed in both repos; static migration review found no issues.
- Added a strict-origin-when-cross-origin referrer policy and noreferrer to external store windows in both identical index.html files.
- Hardened backup-controlled frontend data: custom store URLs are accepted only as HTTPS URLs, download-history links are escaped and revalidated, and profile avatars use a strict bounded image-data validator.
- Additional XSS/HTML-context fixes: escaped dynamic game emoji, notification/message IDs embedded in inline event attributes, community edit/delete IDs, payment status class values, and signed receipt URLs; added noreferrer to receipt links.
- Latest index.html blob SHA is synchronized across both repos: c3db60ef8975448bdab65fe3c5853e28dbf4fc19.
- Frontend static scan: no eval(), new Function(), document.write(), or outerHTML assignments found; 89 innerHTML assignments and 3 insertAdjacentHTML calls remain. Several unescaped attribute contexts found in this pass were fixed, but all remaining sinks still require contextual review; the count is not a vulnerability count and does not certify the page XSS-free.
- No CSP meta policy was forced: the static app has extensive inline scripts/styles and depends on external services; a rushed restrictive policy could break authentication and app features. GitHub Pages response headers need hosting-level configuration, not HTML meta tags.

## Required configuration / remaining
1. Turnstile is NOT active yet: the frontend site key is blank and Supabase Auth CAPTCHA protection has not been confirmed enabled. Create a Cloudflare Turnstile widget, put its Site Key in the frontend, then enable Supabase Auth CAPTCHA with the Secret Key in Authentication > Bot and Abuse Protection. Never put the Secret Key in HTML or GitHub.
2. Add PLAYVAULT_RELEASE_SECRET to PlayVault-New Actions secrets. The workflow now falls back to a GitHub issue if the secret is missing, but Supabase/Telegram delivery will not work until the secret is configured. Never commit or paste the secret.
3. Enroll/verify TOTP MFA for the sole admin (previous check: 1 admin, 0 verified factors). Admin-management and broadcast Edge Functions require AAL2; review direct admin RLS MFA enforcement after enrollment.
4. Enable main branch protection in both repos: require PRs and CodeQL; block force-push/deletion. GitHub API read for branch protection returned 403 and rulesets were empty; the connected GitHub integration has no branch-protection write capability, so this remains a repository-owner action.
5. Supabase still reports 16 authenticated-callable SECURITY DEFINER warnings; preserve their internal checks.
6. Leaked Password Protection remains disabled per the owner's earlier instruction.

The 19 no-policy findings are informational because client grants are absent; do not add broad policies just to silence the linter. Re-run security checks after changes. Never expose service-role keys, webhook secrets, or bot tokens.


## Multi-layer defense rollout (2026-12-21)
- Added `.github/workflows/playvault-defense.yml`: runs on pushes to main, pull requests, manual dispatch, and daily schedule.
- ClamAV refreshes signatures and scans repository working-tree files; Gitleaks scans repository history for exposed secrets; Trivy checks filesystem dependencies, secrets, and risky configuration for CRITICAL/HIGH findings.
- Security scan failures on trusted non-PR events are sent to the existing `playvault-incident-intake` Edge Function using `PLAYVAULT_RELEASE_SECRET`. If delivery cannot be confirmed or the secret is absent, the workflow creates/reuses a GitHub issue. No automatic deletion or account-wide blocking is performed from scanner output alone.
- The new workflow is separate from the Pages deployment workflow; a security finding does not automatically publish or rewrite site files.
- Current Storage inventory: `pv-game-files` and `pv24-payment-proofs` are both private. The user-upload scan/quarantine pipeline is documented in the later rollout section below; ClamAV repository CI and Storage upload scanning are separate workflows.
- GitHub Pages currently serves `*.github.io`. Cloudflare zone WAF rules require traffic to pass through a Cloudflare-managed custom domain/proxied DNS record. The current `github.io` hostname cannot simply be placed behind the user's Cloudflare zone. Cloudflare Pages can host a static site from Git, but changing the production origin requires a planned migration of Supabase Auth redirect allowlists, service-worker scope, canonical links, and any origin-bound integrations. No hosting/DNS migration was performed.
- Restore runbook: disable the affected upload/feature or revert the offending commit from a known-good Git revision; review the incident evidence and logs first, then rerun the defense workflow and Pages deployment checks. Do not automatically roll back the entire site based on one heuristic detection.
- Required for automatic Supabase incident recording: configure the existing `PLAYVAULT_RELEASE_SECRET` GitHub Actions secret. Never put it in repository files or frontend code.


## Storage upload quarantine and recovery rollout (2026-12-21)
- Added private table `private.pv_storage_scan_queue` with RLS enabled and no client-role grants. A database trigger queues every new object written to `pv-game-files` or `pv24-payment-proofs`.
- Updated both existing Storage read policies so an object is downloadable only after its queue row is marked `clean`. New uploads therefore remain unavailable while pending, after a detection (`quarantined`), or after a scan error. Both Storage buckets remain private.
- Deployed Edge Function `playvault-storage-scan-queue` (JWT verification disabled only because it authenticates every request with the existing release/security webhook secret verified against Vault). It issues short-lived signed URLs only to the scanner workflow and accepts bounded scan results.
- Added `.github/workflows/playvault-storage-scan.yml`: ClamAV with refreshed community signatures scans pending uploads every 15 minutes, on main pushes, or manually. Clean files are released; detected files remain in their private bucket but are blocked by Storage RLS (logical quarantine). Scan errors are retried up to five times and then require owner review. Failed scans are sent to the existing Supabase incident intake, with a GitHub issue fallback.
- Current verification: queue table RLS is enabled, insert trigger exists, both read policies are gated, and both buckets currently contain zero objects. Because there are no existing uploads, an end-to-end file scan and infected-file test have not yet been performed. The next real upload will exercise the pipeline; do not upload malware as a test.
- Recovery: successful repository defense runs package the exact Git commit as a GitHub Actions artifact retained for 30 days. Git history remains the durable source recovery path; revert the offending commit to a known-good revision to trigger the Pages deployment. The artifact is a temporary source snapshot, not a database or Storage backup. Supabase data restoration still requires a separate database backup/export plan.
- Cloudflare WAF is not available on the current `github.io` hostname. Closest no-cost substitutes on the current architecture are GitHub Pages' managed HTTPS/CDN edge, repository scanning, private Storage plus quarantine, and Supabase Auth's built-in abuse/rate controls. Cloudflare Turnstile is a free bot-challenge option but remains unconfigured until a Site Key and Secret Key are added to the correct frontend/Auth settings. None of these is a configurable Cloudflare WAF; a true WAF still requires a Cloudflare-proxied custom domain or a hosting migration.


## Non-destructive security assessment (2026-12-21)
- Scope: passive configuration review, GitHub workflow results, Supabase privilege/RLS checks, and read-only synthetic-identity isolation checks. No exploit payloads, load tests, destructive actions, account changes, user-data edits, or real uploads were attempted.
- Latest verified GitHub runs on revision `8f343c167d6033c6b9779c548c8f6981e8d7937f`: Multi-Layer Defense succeeded, Storage Upload Scanner succeeded, CodeQL succeeded. The Pages deployment run for the same revision also succeeded. Storage scanner saw an empty queue; this is not evidence that a real uploaded file has been scanned.
- Supabase project status was `ACTIVE_HEALTHY`. Both PlayVault Storage buckets are private; the inventory showed zero objects and zero queue rows.
- RLS/privilege checks: anonymous role has no SELECT grant on profiles or notifications; anonymous and synthetic authenticated identities have no SELECT grant on the private scan queue; list-pending and record-result RPCs are not executable by anon/authenticated. A synthetic authenticated identity returned zero rows for notifications, DMs, and private PlayVault Storage.
- Invalid webhook-secret check returned false as expected. The scan queue trigger exists. Direct EXECUTE permission on the trigger function `private.pv_enqueue_storage_scan()` was revoked from PUBLIC, anon, and authenticated; the trigger itself remains installed. This reduces unnecessary client-facing function surface without changing the trigger's installed behavior.
- Added read-only repeatable checks at `supabase/security-smoke-check.sql`.
- Supabase security advisor still reports leaked-password protection disabled and 41 authenticated-callable SECURITY DEFINER functions. These warnings need function-by-function review; they are not proof of an exploitable vulnerability and must not be mass-revoked without understanding each function's authorization checks.
- Owner/admin MFA: one owner and one admin account were present, but there were zero verified owner MFA factors. Sensitive owner actions that require AAL2 cannot be fully validated until the owner enrolls MFA.
- Turnstile is not configured. The current GitHub Pages hostname does not provide a configurable Cloudflare WAF. Current no-cost compensating controls are GitHub Pages' managed HTTPS/CDN edge, CodeQL + ClamAV + Gitleaks + Trivy CI scans, Dependabot for GitHub Actions, Supabase RLS/private Storage, and the existing server-side webhook secret checks. These are layered safeguards, not a WAF and not DDoS protection.
- Branch protection could not be verified using the connected GitHub integration; its branch-protection read returned 403 and repository rulesets were empty. Require PR reviews/CodeQL and disallow force pushes in GitHub repository settings when the owner can access those settings.
- No active penetration test or destructive attack was run. End-to-end upload quarantine, cross-account isolation with two real accounts, signed-URL delivery, Supabase incident-intake HTTP delivery, Telegram notification, MFA-gated owner actions, and actual restore-from-backup remain untested. Do not report them as passed.


## Nightly security archive integrity (2026-12-30)
- The existing nightly schedule is intentional: create the archive at 20:00 Asia/Tehran, then clean eligible live operational rows at 20:30 only after a batch is marked completed.
- The cleanup is not disabled. Notifications, resolved moderation/reports, completed admin/audit events, sent alert deliveries and other configured operational rows are retained in `pv_archive.records` before their exact live-row copies are removed.
- Audit of the live archive found the 2026-12-29 batch completed with 524 archived rows, including 301 notifications, 94 security-alert delivery events and 8 owner security alerts. Cleanup also completed for that batch.
- The audit identified three private-schema tables missing from the nightly archive: `private.pv_security_incidents`, `private.pv_emergency_audit_log`, and `private.pv_emergency_incidents`. It also found that `public.pv_security_alert_events` (147 rows, including failed Telegram deliveries) was not included in the private-event archive migration, although the cleanup routine only deletes successfully delivered alert rows.
- Migration `20261230130000_archive_private_security_events.sql` now captures all four sources before a nightly batch can transition to `completed`, and backfills currently retained rows into the latest completed archive batch. The security-alert source uses its verified primary key `event_key`. The migration never deletes or modifies live incident/audit/alert rows; existing cleanup continues to remove only its explicitly eligible rows after a completed backup.
- The migration and read-only verification query are staged in PR #50 only. They have NOT been applied to production. After migration deployment, run `supabase/security-archive-verification.sql` and confirm the archived count for each source equals or exceeds the current live count in the latest completed batch before relying on the new archive coverage. Failed alert deliveries remain live for follow-up and are also preserved in the archive.
- Continue to preserve the intentional 20:00 backup / 20:30 cleanup schedule. Never disable cleanup as a workaround; fix archive completeness and enforce the backup-completed gate instead.


## Private messaging media lifecycle (staged 2026-12-30)
- The staged capability migration extends the existing private Storage scan queue to `pv-stories` and `pv-view-once`, in addition to the existing scanned buckets. The Storage scanner Edge Function returns only the explicit allowlisted buckets; ClamAV marks objects clean, quarantined or error.
- Story object reads require both a live audience-authorized story row and a clean scan-queue row. Stories are private, default to 24-hour expiry, and an hourly Vault-authenticated Edge Function removes expired story objects and expired unclaimed one-time media through the Storage API.
- View-once media is uploaded to a dedicated private bucket with no authenticated SELECT policy. The recipient-facing Edge Function checks clean scan state, atomically claims the media once, streams bytes, then attempts object deletion. The claimed state prevents a second delivery even if object deletion fails. This does not prevent screenshots or copying after delivery.
- Do not apply migration `20261230180000_private_messaging_capabilities.sql` or deploy the new Edge Functions to production until a staging replay verifies RLS, Storage scanner inclusion, story expiry, and a concurrent two-request view-once test.
- Contact sharing is a user-triggered Contact Picker/manual fallback. Name is required; phone and email require separate confirmation. Contact data is placed only in the explicitly sent message body; no address-book upload or background enumeration is performed.
- Device registry revocation is app-level only. It does not revoke the underlying Supabase Auth JWT or every direct API session; sensitive server endpoints still need a server-bound device credential/session validation before claiming complete device revocation.
- Group-call room/token boundary fails closed until an SFU and TURN provider are configured. E2EE remains disabled until a vetted protocol implementation and independent cryptographic audit are complete.
