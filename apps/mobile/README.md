# PlayVault Android / iOS

**Release candidate:** 1.2.5 (Android versionCode 22; iOS buildNumber 22). The first production binary with Expo Updates is required before production OTA can be received.

Expo React Native application for PlayVault-New. The app preserves the full current PlayVault feature set by using the official site as its authenticated feature surface, with a native mobile shell and a dedicated native Sync Center.

## Shared identity and data
- Sign in using the existing site login flows (email/password, email link, or Telegram OTP).
- Email and Telegram remain separate identities until the user completes the site's verified account-linking flow.
- Server-backed features use the same Supabase user ID and project across devices.
- The mobile Sync Center checks the signed-in Supabase session and invokes the site's existing cloud sync for favorites/reviews.
- It does not claim that every browser-only preference is already cloud-synced. Expanding synchronization to every local preference requires a per-feature data audit and server-side persistence work.

## Run
```bash
npm install
npx expo start
```

## Android APK
```bash
npx eas-cli build --platform android --profile preview
```

## iOS IPA
```bash
npx eas-cli build --platform ios --profile production
```
An installable iOS IPA requires Apple Developer signing credentials and provisioning. Never commit signing secrets to GitHub.

## Required physical-device checks
Email/password, magic link, Telegram OTP, account linking, MFA, upload, chat, notifications, Safe Mode, owner-only King panel, session persistence, app resume and offline recovery.

## Preview build isolation

- Preview and development builds use the separate Android package `com.playvault.mobile.preview` and iOS bundle identifier `com.playvault.mobile.preview`; they cannot overwrite the production app.
- Production builds keep `com.playvault.mobile` on both platforms. The selected EAS profile controls both the app identity and OTA channel.

## Over-the-air updates

- Release builds include `expo-updates` and use the Expo EAS Update service.
- The app config embeds the matching `expo-channel-name` header for the EAS build profile. EAS build/update workflows explicitly select `preview` or `production`; a local build without an explicit profile defaults to `preview` to avoid accidentally connecting a development build to production.
- OTA availability is checked automatically on app launch and compatible update files are downloaded in the background. Open the OTA control beside CLOUD to view status; when a compatible update is ready, choose Apply OTA to restart into it. OTA updates JavaScript and compatible assets only; native code, permissions, SDK changes, and native dependencies still require a new signed APK/IPA.
- Publish updates only through the manually triggered `.github/workflows/eas-update.yml` workflow. Test on the `preview` channel before selecting `production`.
- The first build containing `expo-updates` is required. Existing installed binaries without the native updates module cannot receive OTA updates.



## 1.2.5 OTA preview verification

- This branch is an isolated preview build; it must install beside, never over, the production app.
- Confirm package/bundle ID `com.playvault.mobile.preview`, OTA channel `preview`, version `1.2.5`, and Android versionCode `22` before testing.
- Verify OTA check, compatible update download, user-triggered apply/relaunch, and fallback to the installed bundle after a failed update.
- Do not publish production OTA or stable release metadata from this branch.
