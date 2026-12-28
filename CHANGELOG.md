# PlayVault changelog

## Release candidate — website V30.9.1.13 / Android 1.2.5
- Added Expo Updates support to the Android app candidate; website app card shows OTA only after verified release metadata reaches versionCode 22.
- Added compact Eitaa and Telegram icons near the top hero and removed the separate Eitaa footer bar.
- Fixed email magic-link registration for first-time users, added a 60-second resend cooldown and clearer 429 handling.
- Security hardening: remove Telegram client secrets from persistent browser storage; use Web Crypto for login-session and trusted-device identifiers; stop persisting Supabase auth UUIDs in local profiles.
- Production release metadata remains unchanged until a signed production APK is verified and published.
