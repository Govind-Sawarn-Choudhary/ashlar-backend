# Server update (copy-paste)

SSH into VPS, then:

```bash
cd /path/to/ashlar-backend
git pull origin main
bash scripts/vps-git-pull-deploy.sh
```

`.env` (with Firebase) is in this **private** repo — after `git pull`, run deploy script; no manual Firebase copy needed if `.env` is up to date.

Check:

```bash
curl -s http://160.191.14.97:8080/health
```

Expect: `"firebasePhoneLogin":true` and `"pushEnabled":true`.

## Pushing `.env` from your Mac

Repo is private, but **GitHub still blocks pushes** that contain a Google service-account key in `.env`. After changing `.env`:

1. Commit and `git push` as usual.
2. If push is rejected (GH013), open the link GitHub prints → **Allow secret** (private repo only).
3. Run `git push origin main` again.

`.firebase-service-account.json` stays **gitignored**; VPS can rely on `FIREBASE_SERVICE_ACCOUNT_JSON` inside `.env` from `git pull`.

## App test (Flutter)

Repo: `ashlar-flutter` — `git pull`, build with `env.production.json` or install latest APK.

Firebase Console: Phone auth ON + Android SHA-1 (see `flutter/TESTING.md`).