# PlayVault Security Operations

Audit date: 2026-12-18

This document records verified hardening work and the remaining maintainer actions. It does not claim that the application is immune to attacks or assign an unverified security percentage.

## Completed

- Tightened the `search_path` of 12 `SECURITY DEFINER` functions in migration `20261218000100_harden_security_definer_search_paths.sql`.
- Explicitly revoked `PUBLIC` and `anon` execution from 16 sensitive RPC functions while preserving required `authenticated` execution and existing per-user, ownership, or MFA checks. Migration: `20261218120138_harden_sensitive_rpc_execute_grants.sql`.
- Verified that none of the 43 public-schema `SECURITY DEFINER` functions is executable by `anon`; 16 remain executable by `authenticated` and must retain their internal authorization checks.
- Verified that the 19 public tables flagged as RLS-enabled-without-policies have no direct grants to `anon` or `authenticated`; they remain server-side only.
- Verified that both Storage buckets are private. Payment-proof uploads are owner-scoped; administrator access is controlled by the admin membership policy.
- Verified that the moderation webhook secret is stored in Vault, is 64 characters long, is read by the database trigger, and is checked by a service-role-only verification function. The Telegram webhook uses Telegram's secret-token header.
- Hardened game catalog rendering in `index.html` by escaping dynamic genre, title, description, platform labels, and platform values before HTML insertion.
- CodeQL completed successfully on both repositories after the security changes.
- A static migration review reported no findings in the two committed security migrations.

## Required maintainer actions

1. **Enroll and verify TOTP MFA for the PlayVault administrator account.** The live project currently has one administrator and zero verified MFA factors. The admin-management and broadcast Edge Functions already require AAL2. Do not treat this as complete until a factor is enrolled and verified, and direct admin RLS access has been reviewed for MFA enforcement.
2. **Add the GitHub Actions repository secret `PLAYVAULT_RELEASE_SECRET` to `PlayVault-New`.** The alert workflow in `PlayVault` succeeded, while the corresponding workflow in `PlayVault-New` failed because this secret is missing. Set it in the repository's Actions secrets settings; never commit or paste the value into source code.
3. **Enable branch protection for `main` in both repositories.** Require pull requests and successful CodeQL checks, block force pushes and branch deletion. The current GitHub connection can read repository files but cannot change branch-protection settings; no repository rulesets were returned by the read check.
4. **Review the remaining Supabase security advisories.** The linter still reports 16 authenticated-callable `SECURITY DEFINER` RPCs. Their bodies were inspected for identity, ownership, and MFA checks; keep these checks in place and review them whenever the functions change.
5. **Leaked Password Protection remains disabled.** It was intentionally left unchanged per the project owner's earlier instruction; reconsider enabling it in Supabase Auth settings.

## Verification notes

- The 19 RLS-without-policy findings are informational for this project because direct client grants are absent; do not add broad policies merely to silence the linter.
- A `verify_jwt=false` Edge Function is acceptable only when its handler enforces a separate strong authentication mechanism, such as a secret-token webhook or validated user JWT plus administrator/MFA checks. Re-audit these handlers when changing their deployment configuration.
- Never expose the Supabase service-role key, webhook secrets, or Telegram bot token in browser code, repository files, logs, or chat.
- Security checks are snapshots. Re-run Supabase advisors, CodeQL, migration review, and authorization tests after material changes.
