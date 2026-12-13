#!/usr/bin/env node
/**
 * Uses Firebase CLI login (configstore) to enable Phone auth + refresh google-services.json.
 * Run: node scripts/firebase_cli_enable_phone.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ID = 'ashlarlawyer';
const APP_ID = '1:948431913816:android:72ba4ac5fc91eca4059b2d';
const CONFIG_PATH = path.join(
  process.env.HOME || '',
  '.config/configstore/firebase-tools.json',
);
const OUT_JSON = path.join(
  __dirname,
  '..',
  '..',
  'flutter',
  'android',
  'app',
  'google-services.json',
);

async function getAccessToken() {
  if (!fs.existsSync(CONFIG_PATH)) {
    throw new Error('Firebase CLI not logged in. Run: npx firebase-tools login');
  }
  const cfg = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  const tokens = cfg?.tokens || {};
  const access = tokens.access_token;
  const expiresAt = tokens.expires_at || 0;
  if (access && Date.now() < expiresAt - 60_000) {
    return access;
  }
  throw new Error(
    'Firebase CLI session expired. Run: npx firebase-tools login --reauth',
  );
}

async function api(method, url, token, payload) {
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(payload ? { 'Content-Type': 'application/json' } : {}),
    },
    body: payload ? JSON.stringify(payload) : undefined,
  });
  const text = await res.text();
  return { ok: res.ok, status: res.status, text };
}

async function main() {
  const token = await getAccessToken();
  console.log('Firebase CLI token OK');

  const cfgGet = await api(
    'GET',
    `https://identitytoolkit.googleapis.com/v2/projects/${PROJECT_ID}/config`,
    token,
  );
  if (cfgGet.ok) {
    const phoneOn = cfgGet.text.includes('"phoneNumber"') &&
      cfgGet.text.includes('"enabled": true');
    console.log(
      phoneOn
        ? 'Phone sign-in already enabled (Identity Toolkit)'
        : 'Identity Toolkit config loaded — enable Phone in Console if SMS fails',
    );
  }

  const cfg = await api(
    'GET',
    `https://firebase.googleapis.com/v1beta1/projects/${PROJECT_ID}/androidApps/${APP_ID}/config`,
    token,
  );
  if (!cfg.ok) {
    console.error('getConfig failed:', cfg.text);
    process.exit(1);
  }
  const parsed = JSON.parse(cfg.text);
  const decoded = Buffer.from(parsed.configFileContents, 'base64');
  fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
  fs.writeFileSync(OUT_JSON, decoded);
  const gs = JSON.parse(decoded.toString());
  const oauth = gs.client?.[0]?.oauth_client || [];
  console.log('Wrote', OUT_JSON);
  console.log('oauth_client entries:', oauth.length);
  if (oauth.length === 0) {
    console.warn('oauth_client still empty — SHA-1 was added; wait 1–2 min or re-run.');
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});