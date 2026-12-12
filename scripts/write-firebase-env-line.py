#!/usr/bin/env python3
"""Add or replace FIREBASE_SERVICE_ACCOUNT_JSON in backend/.env from .firebase-service-account.json."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ENV_FILE = ROOT / ".env"
SA_FILE = ROOT / ".firebase-service-account.json"
KEY = "FIREBASE_SERVICE_ACCOUNT_JSON"


def main() -> None:
    if not SA_FILE.is_file():
        raise SystemExit(f"Missing {SA_FILE}")

    one_line = json.dumps(json.loads(SA_FILE.read_text()))
    new_line = f"{KEY}={one_line}\n"

    text = ENV_FILE.read_text() if ENV_FILE.is_file() else ""
    if re.search(rf"^{re.escape(KEY)}=", text, flags=re.M):
        text = re.sub(rf"^{re.escape(KEY)}=.*$", new_line.rstrip(), text, flags=re.M)
        if not text.endswith("\n"):
            text += "\n"
    else:
        if text and not text.endswith("\n"):
            text += "\n"
        if "# Firebase Admin" not in text:
            text += "\n# Firebase Admin — FCM + Phone Auth\n"
        text += new_line

    ENV_FILE.write_text(text)
    print(f"Updated {KEY} in {ENV_FILE}")


if __name__ == "__main__":
    main()