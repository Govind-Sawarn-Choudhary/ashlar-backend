# VPS manual setup (secrets stay on server only)

`.env` and Firebase keys are **not** in git. After `git pull`, configure the server once.

## 1. Clone / update

```bash
cd /path/to/ashlar-backend
git pull origin main
bash scripts/vps-git-pull-deploy.sh
```

## 2. Create `/path/to/ashlar-backend/.env`

Copy from `.env.example` and set real values:

| Variable | Required | Notes |
|----------|----------|--------|
| `PORT` | yes | e.g. `8080` (match nginx/pm2) |
| `JWT_SECRET` | yes | long random string |
| `JWT_EXPIRES_IN` | no | default `30d` |
| `OTP_MODE` | yes | `staging` until DLT SMS; then change |
| `TEMP_OTP_PHONE` | staging | 10-digit test phone |
| `TEMP_OTP_CODE` | staging | e.g. `123456` |
| `WALLET_TOPUP_MODE` | yes | `razorpay` for production |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | yes | admin panel login |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | yes | Razorpay dashboard |
| `AGORA_APP_ID` / `AGORA_APP_CERTIFICATE` | yes | Agora Console (certificate ≠ App ID) |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | yes* | single-line JSON for FCM + Firebase Phone OTP |

\* **Firebase:** either put `FIREBASE_SERVICE_ACCOUNT_JSON=...` in `.env`, **or** place file  
`backend/.firebase-service-account.json` on the VPS (not in git).  
Generate key: Firebase Console → Project settings → Service accounts → **Generate new private key**.

Optional: `WEBRTC_TURN_*` if you use TURN.

Do **not** commit `.env` to GitHub.

## 3. Restart API

```bash
pm2 restart ashlar-api   # or your process name
```

## 4. Verify

```bash
curl -s http://127.0.0.1:8080/health
```

Expect:

- `pushEnabled: true`
- `firebasePhoneLogin: true`

If `false`, Firebase JSON is missing/invalid — fix `.env` or JSON file and restart.

## 5. App (real SMS)

Firebase **Console** (project `ashlarlawyer`):

1. Authentication → Phone → **Enable**
2. Android app → add **SHA-1** + **SHA-256** (debug + release/upload keystores)
3. Download **google-services.json** → commit in `ashlar-flutter` or run locally:

   ```bash
   cd backend && node scripts/firebase_sync_android_phone.mjs
   ```

Flutter release/dev with Firebase OTP:

```bash
flutter run --dart-define-from-file=env.production.json
```

See `flutter/FIREBASE_SETUP.md` and `flutter/TESTING.md`.