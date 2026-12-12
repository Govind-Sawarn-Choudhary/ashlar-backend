# Server update (copy-paste)

SSH into VPS, then:

```bash
cd /path/to/ashlar-backend
git pull origin main
bash scripts/vps-git-pull-deploy.sh
```

First time only — copy Firebase key from your Mac:

```bash
scp backend/.firebase-service-account.json USER@160.191.14.97:/path/to/ashlar-backend/
```

Check:

```bash
curl -s http://160.191.14.97:8080/health
```

Expect: `"firebasePhoneLogin":true` and `"pushEnabled":true`.

## App test (Flutter)

Repo: `ashlar-flutter` — `git pull`, build with `env.production.json` or install latest APK.

Firebase Console: Phone auth ON + Android SHA-1 (see `flutter/TESTING.md`).