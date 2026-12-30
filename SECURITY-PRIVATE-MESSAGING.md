# Private messaging capability status — PR #50

This document describes staged code only. The migration and new Edge Functions are not deployed to production.

## Contacts
- Existing PlayVault profile cards remain consent-based and disclose only display name plus internal profile ID.
- The new contact picker uses the browser Contact Picker API when supported, otherwise a manual entry fallback.
- Name is required; phone and email each require a separate confirmation; a final confirmation precedes adding the card to the outgoing message.
- No address-book upload, background contact sync, or contact enumeration is performed.
- The card is sent as message content; revocation of a message after sending does not erase a copy already delivered to the recipient.

## Stories
- Private bucket `pv-stories`; audience is an explicit list of account UUIDs and the owner.
- Stories expire after 24 hours by default (maximum 7 days at schema level), and Storage reads require an unexpired, non-deleted story row visible to the requesting user.
- An hourly Vault-authenticated cleanup calls `pv-story-cleanup` and removes expired story objects and expired, unclaimed one-time media through the Storage API.
- No public stories or public bucket access are enabled.

## Message translation
- A per-message action preserves the original message and displays the translation separately.
- The user sees a disclosure/confirmation before message text is sent to the configured translation provider.
- The Edge Function requires an authenticated user, limits text to 2,000 characters, validates target language, uses HTTPS, and times out after 12 seconds.
- Translation is unavailable until `PLAYVAULT_TRANSLATION_URL` is configured; optional provider credential is `PLAYVAULT_TRANSLATION_API_KEY`. Never place provider secrets in frontend code.

## Multi-device
- A user-scoped device registry supports listing devices, recording last-seen time, and app-level revocation.
- Existing DM messages and server-backed preferences already live in Supabase; the current local cross-device sync function only syncs its explicit local preference allowlist.
- Important limitation: app-level device revocation does not revoke a Supabase Auth JWT or every direct API session. Do not claim full session revocation until every sensitive server endpoint validates a server-bound device credential or session ID. This is a staged device inventory, not complete cryptographic device binding.

## One-time media
- Uses a dedicated private `pv-view-once` bucket.
- New objects enter the existing ClamAV Storage scan queue. Delivery is refused until the scanner marks the object clean.
- The Edge Function authenticates the recipient, checks scan status, then calls one atomic database UPDATE guarded by `claimed_at IS NULL`. Only the winning request receives the bytes.
- The object is removed through the Storage API after a successful server-side fetch. A failed cleanup does not reopen delivery because the claim remains consumed.
- This prevents a second server delivery. It cannot prevent screenshots, screen recording, or copying after the recipient receives the bytes; the UI states this limitation.

## Group calls
- Adds room and participant tables plus an authenticated, membership-checked token endpoint boundary.
- The endpoint intentionally returns `503 sfu_provider_not_configured`. No provider token is fabricated and no call is marked active.
- Production use still needs an SFU (for example a reviewed LiveKit deployment), TURN configuration, provider credentials in Edge Function Secrets, room lifecycle limits, moderation/reporting, and real multi-party tests.

## E2EE
- End-to-end encryption remains OFF. The existing message transport is not being relabelled as E2EE.
- Recommended design is a reviewed Signal-protocol implementation: asynchronous prekeys (PQXDH/X3DH as supported by the selected library), Double Ratchet per device session, and Sesame-style multi-device session management. Do not implement primitives manually.
- Required before activation: audited client library and version pinning, identity-key verification/safety numbers, signed one-time prekeys, replay and downgrade protection, device add/remove/revocation, encrypted attachment keys, encrypted local key storage, secure recovery/backup that does not hand the server plaintext keys, migration of old chats, and an independent cryptographic audit.
- No home-grown encryption or server-side key escrow is introduced by this PR.

## Test and deployment boundary
- CI performs syntax/type/static-contract checks on the staged code.
- The migration must be replayed on an isolated Supabase staging branch before any production application. No production migration, Edge Function deployment, merge, or app/site release is authorized by this change.
- Real two-account contact/story/DM checks, a benign file through the actual scanner, a concurrent two-request view-once race, device revocation across two browsers, translation provider invocation, SFU interoperability, and E2EE audit are still external/runtime gates.
