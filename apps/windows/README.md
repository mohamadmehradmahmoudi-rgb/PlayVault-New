# PlayVault Windows

**Release candidate:** 2.5.1.0 — Windows x64 desktop client.

The app opens the official PlayVault-New application in a hardened Electron window so the existing site features, login flows, Supabase identity, owner/admin authorization, bots and data remain consistent with the website.

## Build
```bash
npm install
npm run dist
```
The installer is emitted under `dist/`. On a reviewed push to `main`, GitHub Actions builds the Windows x64 installer and publishes it to the `windows-latest` release. Pull-request builds are test artifacts only.

## Security
Context isolation, sandboxing, disabled Node integration, HTTPS-only external navigation and external-link handoff are enabled. All sensitive permissions remain enforced by the PlayVault backend.

The Windows workflow signs the installer when the repository secrets `WINDOWS_CERTIFICATE_BASE64` and `WINDOWS_CERTIFICATE_PASSWORD` are configured, then verifies the Authenticode signature. Without those credentials the installer remains unsigned; the website download card labels that status clearly. SHA-256 metadata is still published for integrity checking.
