# PlayVault Security Operations
Audit snapshot: 2026-12-18. No security percentage or immunity is claimed.

## Completed
- Hardened search_path on 12 SECURITY DEFINER functions (migration 20261218000100).
- Revoked PUBLIC/anon execution from 16 sensitive RPCs; preserved authenticated access and internal identity/ownership/MFA checks (migration 20261218120138).
- Verified 43 public SECURITY DEFINER functions: 0 executable by anon; 16 by authenticated.
- 19 RLS/no-policy tables have no anon/authenticated grants; both Storage buckets are private.
- Moderation webhook secret is in Vault (64 chars), read by its DB trigger, and verified by a service_role-only function. Telegram webhook checks Telegram's secret-token header.
- Escaped dynamic game catalog fields before HTML insertion. CodeQL passed in both repos; static migration review found no issues.

## Remaining
1. Enroll/verify TOTP MFA for the sole admin (1 admin, 0 verified factors). Admin-management and broadcast Edge Functions require AAL2; review direct admin RLS MFA enforcement after enrollment.
2. Add PLAYVAULT_RELEASE_SECRET to PlayVault-New Actions secrets. Its alert workflow failed because it is missing; PlayVault's succeeded. Never commit or paste the secret.
3. Enable main branch protection in both repos: require PRs and CodeQL; block force-push/deletion. Current GitHub connection cannot change protection settings; no rulesets were returned.
4. Supabase still reports 16 authenticated-callable SECURITY DEFINER warnings; preserve their internal checks.
5. Leaked Password Protection remains disabled per the owner's earlier instruction.

The 19 no-policy findings are informational because client grants are absent; do not add broad policies just to silence the linter. Re-run security checks after material changes. Never expose service-role keys, webhook secrets, or bot tokens.
