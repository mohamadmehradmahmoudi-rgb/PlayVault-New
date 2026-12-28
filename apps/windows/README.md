# PlayVault Windows

**Release candidate:** 1.2.6 — Windows x64 desktop client.

The app opens the official PlayVault-New application in a hardened Electron window so the existing site features, login flows, Supabase identity, owner/admin authorization, bots and data remain consistent with the website.

## Build
```bash
npm install
npm run dist
```
The installer is emitted under `dist/`. On a reviewed push to `main`, GitHub Actions builds the Windows x64 installer and publishes it to the `windows-latest` release. Pull-request builds are test artifacts only.

## Security
Context isolation, sandboxing, disabled Node integration, HTTPS-only external navigation and external-link handoff are enabled. All sensitive permissions remain enforced by the PlayVault backend.

The current Windows installer workflow does not apply an Authenticode certificate. Do not treat the installer as publisher-signed until a Windows code-signing certificate is configured and the signature is verified.
