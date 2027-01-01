## Website V30.9.2.017 — Winter Festival 2027

### Added
- Temporary black-and-silver winter styling with optional lightweight snow/star particles, a live Tehran-time countdown, and automatic expiry.
- One-time, server-validated three-day Plus gift for eligible signed-in accounts.
- Server-calculated 20% discount on new Plus orders through January 3, 2027 (Tehran time), with original and discounted amounts stored per order.
- Clear notice that Pro checkout is not enabled; no unsupported Pro discount is advertised as purchasable.

### Validation
- SQL syntax checked in a rolled-back transaction; the server discount and one-time gift RPC were exercised in rolled-back test transactions.
- Public smoke tests added for desktop/mobile pricing and reduced-motion behavior.

---

## 2.5.3.11 — Android WebView touch dispatch

### Fixed
- Made the native loading skeleton transparent to touch input so it cannot intercept taps intended for the WebView, even if the loading state lingers.
- Removed unnecessary Android nested-scroll interception from the WebView; normal scrolling remains enabled.
- Added regression assertions for loader touch pass-through and a real login disclosure click.

### Changed
- Android version 2.5.3.11 (versionCode 54); iOS buildNumber 52; native runtime pv-shell-16.

### Validation
- Website browser interaction and Android native wrapper checks must pass before this release is considered verified.

---

## 2.5.3.10 — Android login scrolling and quick dock

### Fixed
- Restored normal document-level vertical scrolling on the unauthenticated mobile login screen so Android WebView gestures are not trapped by a fixed, overflow-hidden parent.
- Enabled explicit WebView scrolling and Android nested-scroll support.
- Restored the native quick dock to six actions: Home, Library, Community, Notifications, Account, and Messages; Plus and Admin remain outside the mobile quick dock.

### Changed
- Android version 2.5.3.10 (versionCode 53); iOS buildNumber 51.

### Validation
- Added mobile login scroll and native six-item dock regression checks to the Playwright suite.
- Website and Android CI must pass before this release is considered verified.

---

## 2.5.0.1 — Android release notifications\n\n- Added native Android push notifications for new PlayVault releases.\n- Tapping a release notification opens PlayVault and displays the update prompt.\n- Registered device tokens are tied to the authenticated account and can be re-associated when the account changes.\n\n# PlayVault changelog

## [2.1.1.0] - 2026-12-29

### Added
- Expanded private-chat reactions with a categorized emoji picker, category tabs, emoji search, and rendering for every reaction used on a message.
- Refined Telegram-inspired private-chat surfaces: conversation list, message bubbles, sticky chat header, compact tool panels, media gallery, search, call overlay, and full-screen mobile conversation navigation.
- Added a dedicated reaction-selection flow to the per-message action menu.

### Changed
- Android app version is 2.1.1.0 with versionCode 34; iOS buildNumber advances to 34.
- Windows desktop package and installer target version 2.1.1.0.
- Versioned release verification reads the Windows installer version from package metadata instead of hard-coding an old installer filename.

### Validation
- This release candidate requires CI checks and real-device verification of private-chat screens, reaction selection, single-message forwarding, and attachment sending before public release.

---

## [2.1.0.0] - 2026-12-29

### Added
- Telegram-inspired private messaging controls: edit messages, delete for both sides or hide locally, reply, forward, emoji reactions, text formatting, pinned messages, search, archive, mute, pinned chats, timed auto-delete, and a per-chat media gallery.
- Image, video, audio and document attachments with pre-send previews; private storage remains behind the existing malware-scan approval gate.
- Voice-note recording and round-video recording from supported browsers and mobile WebViews.
- One-to-one WebRTC voice and video call signaling, incoming-call controls, camera/microphone controls, and call status lifecycle.
- Contact-scoped online and last-seen status for private conversations.
- Android camera/microphone permissions, iOS camera/microphone usage prompts, and Windows Electron session-scoped media permission prompts for calls and media recording.

### Changed
- Android versionCode and iOS buildNumber advance to 33; app version is 2.1.0.0 and native runtime is pv-shell-5.
- Private attachment storage accepts supported audio/video MIME types and up to 25 MB per file, while keeping the bucket private and using the existing ClamAV scan gate.
- Muted private conversations no longer create new in-app message notifications.

### Security and limitations
- Message, reaction, call and preference access is enforced through authenticated Supabase RLS and server-side RPC validation; blocked/restricted accounts cannot initiate calls.
- WebRTC currently uses STUN by default. A TURN relay must be configured before calls can be considered reliable across restrictive mobile networks.
- Private message content remains server-stored and is not end-to-end encrypted in this release.

---

## [2.0.0] - 2026-12-29

### Added
- Server-backed XP quest board with daily attendance, weekly activity, social, community, collection, review, and streak challenges.
- Minecraft-inspired player ranks: Dirt, Coal, Copper, Iron, Gold, Redstone, Lapis, Emerald, Diamond, Obsidian, and Netherite.
- Group creation unlocked at 100 XP; standard accounts may create one group and active Pro accounts may create up to five.
- Pro-only weekly challenges and streak rewards.

### Changed
- Lifetime XP is capped at 10,000 and all awards are calculated on the server with idempotent event keys.
- Android and iOS app version identity is 2.0.0 with native build number 28; Windows desktop version is 2.0.0.
- OTA-compatible JavaScript changes remain on the stable pv-shell-2 runtime; native changes require a signed native build.

### Fixed
- Player display names resolve from authenticated account metadata and server profile records instead of the generic Player fallback.
- Embedded app version labels report the installed native app version rather than the website version.
- Windows desktop native bridge reports the actual desktop package version.

### Security
- Group eligibility and Pro entitlements are enforced server-side.
- Follow, group membership, room, and message actions use authenticated RLS-protected database paths.

---

## PlayVault cross-platform release candidate — 1.2.6 / website V30.9.1.13
- Added a guarded, exact-match compatibility patch for Expo CLI 54's tar 7 stream-pipeline call so it uses tar 8's `input` API. The patch refuses unknown CLI source layouts and is verified by native prebuild and APK CI.
- Android candidate uses versionCode 23 and a stable-keystore fingerprint check before the main-branch APK can publish; high-severity dependency audit is now a blocking release gate.
- iOS CI discovers the generated Xcode workspace and scheme instead of assuming fixed names; main-branch release builds use EAS signing and attempt TestFlight submission before publishing the IPA artifact.
- Windows desktop is aligned to 1.2.6; CI audits dependencies, builds the x64 installer, and publishes verified SHA-256 metadata that activates the Windows download card only after release.

# PlayVault changelog

## Mobile dependency security — 1.2.5 candidate / website V30.9.1.12
- Added a CI diagnostic that prints the exact Expo CLI tar extraction call before selecting a tar 8 compatibility patch. This avoids shipping a security override that breaks native project generation.

# PlayVault changelog

## Mobile dependency security — 1.2.5 candidate / website V30.9.1.11
- Added compatibility-tested candidate overrides for Metro's image-size dependency (2.0.4) and Expo CLI's tar dependency (8.2.1), alongside PostCSS 8.5.23. CI must verify Expo compatibility, bundle generation, and APK build before these overrides are accepted.

# PlayVault changelog

## Mobile dependency security — 1.2.5 candidate / website V30.9.1.10
- Mobile CI now reports unresolved dependency advisories without preventing a diagnostic APK build; the independent dependency-audit workflow remains the release gate and prints exact package paths/versions before failing on unresolved High/Critical findings.
- No forced Expo SDK major upgrade is performed. Known unpatched build-tool advisories remain visible until a compatible upstream fix or verified compatible replacement is available.

# PlayVault changelog

## Mobile dependency security — 1.2.5 candidate / website V30.9.1.9
- Added a root npm override pinning PostCSS to patched 8.5.23, covering the source-map path traversal advisories while staying within the Metro-compatible PostCSS 8 line.
- Mobile CI and the independent dependency-audit workflow now apply only non-breaking npm audit fixes and enforce zero high/critical advisories. The moderate minimatch advisory is not force-upgraded to Expo 58 because that would be a breaking SDK change; it remains visible for a compatible upstream fix.

# PlayVault changelog

## NEXT ERA website — V30.9.1.8 (release candidate)
- Added an independent npm dependency audit workflow for the mobile app. It creates a temporary lockfile in CI and fails the check for high/critical advisories, without modifying repository dependencies or cancelling the APK build.

# PlayVault changelog

## NEXT ERA website — V30.9.1.7 (release candidate)
- The website Android download card now shows an OTA indicator only when verified release metadata has Android versionCode 22 or newer. The current stable metadata (versionCode 18) does not claim OTA support; after the signed 1.2.5 release metadata is published, the site will show OTA.

# PlayVault changelog

## NEXT ERA website — V30.9.1.6 (release candidate)
- Removed the Supabase signInWithPassword response from the local-profile persistence path. The profile bridge now accepts only a sanitized display-name string sourced from the login form/session-scoped pending profile name; session tokens remain in the encrypted Supabase storage adapter.
- Restored the single existing Supabase auth-state bootstrap as the owner of the magic-link session UI; removed the redundant second UI bridge to avoid competing navigation transitions.

# PlayVault changelog

## NEXT ERA website — V30.9.1.5 (release candidate)
- Corrected the Gitleaks configuration to extend the built-in rules and use a rule-scoped AND allowlist. Only the public sb_publishable_ format in root index.html is suppressed for generic-api-key; default secret detection remains enabled.

# PlayVault changelog

## Mobile release candidate — 1.2.5
- Set the OTA-enabled PlayVault production app candidate to version 1.2.5, Android versionCode 22 and iOS buildNumber 22. This supersedes the unreleased 1.3.1.1 candidate; it is not a downgrade of any published release.
- Expo Updates remains enabled with runtimeVersion appVersion and preview-only channel for PR builds. Production OTA remains blocked until reviewed code is merged and a production-signed binary is published.

# PlayVault changelog

## NEXT ERA website — V30.9.1.4 (release candidate)
- Added a narrow Gitleaks allowlist for the Supabase publishable browser-key format in index.html only. This key class is designed for client-side use; secret-key formats remain detectable and are not allowlisted.

# PlayVault changelog

## NEXT ERA website — V30.9.1.3 (release candidate)
- Fixed the magic-link return path: when Supabase confirms a `SIGNED_IN` event from the email link, or restores an existing session on page load, the website now bridges the authenticated profile and updates the UI instead of leaving the user on the logged-out screen.
- Existing password and six-digit email-code flows remain idempotent because the listener skips the bridge when the login UI has already been authenticated.

# PlayVault changelog

## NEXT ERA website — V30.9.1.2 (release candidate)
- Removed the Supabase Auth user UUID from locally persisted PlayVault profile records. The website stores only the local display profile; authentication tokens remain managed by the encrypted Supabase storage adapter.
- This addresses the final CodeQL cleartext-storage dataflow from signInWithPassword into the generic localStorage profile writer without persisting an auth identifier.

# PlayVault changelog

## NEXT ERA website — V30.9.1.1 (release candidate)
- Removed the large Eitaa channel card from the About/contact section; the Eitaa channel remains available through the compact icon in the home hero.
- Reduced the Eitaa and Telegram quick-link icons to a compact 28px control with an 18px logo.
- Kept the Telegram icon linked to the official PlayVault Telegram channel.

# PlayVault changelog

## NEXT ERA website — V30.9.1.0 (release candidate)
- Supabase Auth session values are now encrypted with AES-GCM using a non-extractable Web Crypto key stored in IndexedDB. Session, four-day and trusted-device modes store ciphertext only; unsupported browsers fall back to in-memory auth rather than plaintext persistence.
- Telegram OAuth client_secret is held in page memory only. Only non-secret request metadata is kept in sessionStorage; a reload safely requires starting Telegram login again.
- Owner icon preview is generated from a rasterized PNG blob instead of the original user-selected file; temporary preview URLs are revoked when replaced or when the page is left.

# PlayVault changelog

## NEXT ERA website — V30.9.0.9 (release candidate)
- Improved client runtime error telemetry to include the originating script URL, line/column and a bounded stack trace when available. This supports root-cause diagnosis without changing the user-facing site flow.

# PlayVault changelog

## NEXT ERA website — V30.9.0.8 (release candidate)
- Fixed the website-validation workflow so CodeQL annotations are collected only after the CodeQL check has completed and its annotation count is available. This prevents a false empty triage report caused by racing the scanner.

# PlayVault changelog

## NEXT ERA website — V30.9.0.7 (release candidate)
- Security hardening: keep the Telegram OAuth client secret in session-scoped storage only; omit it from persistent local storage.
- Replaced insecure Math.random fallbacks for login-session and trusted-device identifiers with Web Crypto random identifiers; trusted-device registration fails closed if secure randomness is unavailable.
- Corrected file MIME-type regex grouping without widening accepted file types.
- Retained compact Eitaa and Telegram quick links near the top of the home hero and removed the redundant Eitaa footer bar.
- Retained email magic-link account creation for new users and the local resend cooldown; no Supabase authentication settings were changed.

# PlayVault changelog

## NEXT ERA website — V30.9.0.6 (release candidate)
- New personal dashboard experience and recent activity surfaces.
- Gamer profile progression, XP, badges and leaderboard-related foundations.
- Community rooms, follows and member interaction surfaces.
- PlayVault-aware assistant, missions and achievements, and smarter game-library experience.
- Owner command-center experience.
- Added Supabase migrations for community rooms/follows and player leaderboard/mission RPCs. These migrations are not deployed to production yet.
- Optimized leaderboard aggregation to calculate activity totals only for users who explicitly opted into public ranking, rather than aggregating every account's activity.
- Fixed malformed quoting in the leaderboard profile button, which could stop the leaderboard script from parsing.
- Added a website CI workflow that parses every inline JavaScript block and validates Android update metadata JSON.
- Repaired the malformed Builder Studio preview helper and restored valid inline-script parsing; the full builder flow remains Coming Soon and is not activated by this release candidate.
- Moved the NEXT ERA dashboard CSS and renderer into real top-level page assets so the dashboard is styled and its renderer runs on the main page.
- Added compact Eitaa and Telegram icon links near the top of the home hero and removed the redundant Eitaa footer bar.
- Fixed email magic-link sign-in so users without an existing Auth account can create one through the link flow; display name is captured when supplied.
- Added a local 60-second resend cooldown and clear handling for Supabase email-send rate limits.

## Mobile — 1.3.1.1 (release candidate)
- Added Expo Updates support and background checks/downloads for compatible OTA bundles.
- OTA status is hidden from the main screen and opens from the OTA control beside CLOUD.
- Users can apply a ready OTA update from the status panel.
- Kept the full APK installer path for native-code, SDK, permission and native dependency updates.
- WebView now reports the actual installed app version in its user-agent instead of a stale hard-coded version.
- Aligned OTA channel configuration with the selected EAS update channel.
- Added a workflow guard so production OTA cannot be published from a feature branch.
- Added CI assertions to verify the embedded EAS channel on every mobile build and validate preview/production profile mapping; unsupported profiles are rejected.
- Local builds default to the preview channel unless an explicit EAS profile is selected, preventing accidental production-channel use.
- Android versionCode: 21.
- iOS buildNumber: 21.

## Security and validation notes
- Community message edits now require membership in the destination room.
- Latest static VibeRaven scan: 0 critical, 0 high, 0 warning findings; 36 items still require runtime security/RLS validation.
- Preview OTA connectivity was confirmed previously, but applying a changed JS bundle on a physical device remains a release gate.
- No production website deployment, Supabase production migration, or production OTA publication has been performed by this release candidate.
