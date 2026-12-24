# PlayVault Mobile

Expo React Native shell for the existing PlayVault-New site. It loads the canonical site so the existing authentication, game library, community, chat, notifications, owner tools, bots, and server-side security rules remain the source of truth instead of being reimplemented with weaker client-side copies.

## Requirements

- Node.js LTS
- Expo Go for a quick device preview, or EAS Build for installable Android/iOS builds
- Access to the PlayVault GitHub repository

## Run locally

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go. Android emulator: `npm run android`. iOS simulator: `npm run ios`.

## Build an Android APK

```bash
npx eas-cli build --platform android --profile preview
```

For Play Store AAB use the production profile:

```bash
npx eas-cli build --platform android --profile production
```

iOS production builds require an Apple Developer account and signing credentials.

## Security notes

- No service-role key, secret key, or provider API key is bundled in this app.
- Authentication and authorization remain enforced by the existing Supabase project and Edge Functions.
- The app only keeps PlayVault's own site navigation inside the WebView; external destinations are opened by the operating system.
- This app shell does not bypass owner-only checks, MFA, RLS, or Safe Mode.
- Do not treat hiding a screen in the app as access control; sensitive operations must remain protected server-side.

## Current scope

This first mobile foundation preserves the full existing website experience inside a native Android/iOS application shell with mobile-safe controls, loading/error handling, refresh, and Android back navigation. It is not yet a full native rewrite of every website screen. Validate login, magic links, uploads, media, chat, notifications, owner MFA, and Safe Mode on physical devices before publishing.
