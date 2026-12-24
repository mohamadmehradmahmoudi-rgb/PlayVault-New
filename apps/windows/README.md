# PlayVault Windows

Windows x64 desktop client. It opens the official PlayVault-New application in a hardened Electron window so the existing site features, login flows, Supabase identity, owner/admin authorization, bots and data remain consistent with the website.

## Build
```bash
npm install
npm run dist
```
The installer is emitted under `dist/`. GitHub Actions also builds and uploads the Windows installer as a workflow artifact.

## Security
Context isolation, sandboxing, disabled Node integration, HTTPS-only external navigation and external-link handoff are enabled. All sensitive permissions remain enforced by the PlayVault backend.
