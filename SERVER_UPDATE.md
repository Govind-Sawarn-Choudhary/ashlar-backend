# Server update (copy-paste)

Secrets live only in **VPS `.env`** (see `VPS_MANUAL_SETUP.md`). Not in git.

```bash
cd /path/to/ashlar-backend
git pull origin main
bash scripts/vps-git-pull-deploy.sh
pm2 restart ashlar-api
```

Check:

```bash
curl -s http://160.191.14.97:8080/health
```

Expect: `"firebasePhoneLogin":true` and `"pushEnabled":true` (both mean Firebase Admin **initialized**, not only JSON present).

## App test (Flutter)

Repo: `ashlar-flutter` — build with `env.production.json` for real Firebase SMS.

One-time: `flutter/VPS_MANUAL_SETUP.md` is in backend; Firebase Console steps in `flutter/FIREBASE_SETUP.md`.