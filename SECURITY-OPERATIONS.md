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
