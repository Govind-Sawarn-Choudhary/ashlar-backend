#!/usr/bin/env node
/**
 * Add debug SHA to Firebase Android app + refresh flutter/android/app/google-services.json
 * Usage: node scripts/firebase_sync_android_phone.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleAuth } from 'google-auth-library';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const SA_PATH = path.join(ROOT, '.firebase-service-account.json');
const OUT_JSON = path.join(
  ROOT,
  '..',
  'flutter',
  'android',
  'app',
  'google-services.json',
);

const PROJECT_ID = 'ashlarlawyer';
const PACKAGE = 'com.ashlarlawyerhub.ashlar_lawyer_hub';
const SHA1 = 'C808D8CD2671D8D2DED52F7CADB45683770DEDA5';
const SHA256 =
  '6AA78516E71B3931BBB83FF609E26E59F84C30EDA6D44D8793F9C4CBE8D219B48';

const BASE = 'https://firebase.googleapis.com/v1beta1';

async function api(method, url, token, body) {
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) {
    const err = new Error(`${res.status} ${text}`);
    err.status = res.status;
    err.body = text;
    throw err;
  }
  return text ? JSON.parse(text) : {};
}

async function main() {
  if (!fs.existsSync(SA_PATH)) {
    console.error('Missing', SA_PATH);
    process.exit(1);
  }
  const sa = JSON.parse(fs.readFileSync(SA_PATH, 'utf8'));
  const auth = new GoogleAuth({
    credentials: sa,
    scopes: ['https://www.googleapis.com/auth/firebase'],
  });
  const client = await auth.getClient();
  const tokenResponse = await client.getAccessToken();
  const token = tokenResponse.token;
  if (!token) {
    console.error('No access token');
    process.exit(1);
  }

  let apps;
  try {
    apps = await api(
      'GET',
      `${BASE}/projects/${PROJECT_ID}/androidApps`,
      token,
    );
  } catch (e) {
    console.error('List androidApps failed:', e.body || e.message);
    console.error(
      'Enable Firebase Management API and grant service account Firebase Editor.',
    );
    process.exit(2);
  }

  const list = apps.apps || [];
  const app =
    list.find((a) => a.packageName === PACKAGE) || list[0];
  if (!app) {
    console.error('No Android app in Firebase project');
    process.exit(3);
  }
  const appId = app.appId;
  const parent = `projects/${PROJECT_ID}/androidApps/${appId}`;
  console.log('App:', app.packageName, 'appId:', appId);

  let certs = [];
  try {
    const shaList = await api('GET', `${BASE}/${parent}/sha`, token);
    certs = shaList.certificates || [];
  } catch {
    certs = [];
  }
  const known = new Set(certs.map((c) => (c.shaHash || '').toUpperCase()));

  for (const [hash, certType] of [
    [SHA1, 'SHA_1'],
    [SHA256, 'SHA_256'],
  ]) {
    if (known.has(hash.toUpperCase())) {
      console.log(`SHA present: ${certType}`);
      continue;
    }
    try {
      await api('POST', `${BASE}/${parent}/sha`, token, {
        shaHash: hash,
        certType,
      });
      console.log(`Added ${certType}`);
    } catch (e) {
      const msg = e.body || e.message;
      if (/ALREADY_EXISTS|already exists/i.test(msg)) {
        console.log(`SHA exists: ${certType}`);
      } else {
        console.error(`Add SHA failed (${certType}):`, msg);
      }
    }
  }

  const cfg = await api('GET', `${BASE}/${parent}/config`, token);
  const decoded = Buffer.from(cfg.configFileContents, 'base64');
  fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
  fs.writeFileSync(OUT_JSON, decoded);

  const parsed = JSON.parse(decoded.toString());
  const oauth = (parsed.client?.[0]?.oauth_client || []);
  console.log('Wrote', OUT_JSON);
  console.log('oauth_client entries:', oauth.length);

  // Identity Toolkit / Phone auth bootstrap (fixes CONFIGURATION_NOT_FOUND)
  try {
    await api(
      'PATCH',
      `https://identitytoolkit.googleapis.com/v2/projects/${PROJECT_ID}/config?updateMask=signIn.allowPhoneNumberSignIn,signIn.phoneNumberEnforcementState`,
      token,
      {
        signIn: {
          allowPhoneNumberSignIn: true,
          phoneNumberEnforcementState: 'ENABLED',
        },
      },
    );
    console.log('Enabled Phone sign-in via Identity Toolkit API');
  } catch (e) {
    console.warn(
      'Phone sign-in API patch skipped (enable manually in Console if needed):',
      (e.body || e.message).slice(0, 200),
    );
  }

  const apiKey =
    parsed.client?.[0]?.api_key?.[0]?.current_key || '';
  if (apiKey) {
    try {
      const probe = await fetch(
        `https://www.googleapis.com/identitytoolkit/v3/relyingparty/getProjectConfig?key=${apiKey}`,
      );
      const probeJson = await probe.json();
      if (probeJson.error?.message === 'CONFIGURATION_NOT_FOUND') {
        console.warn(
          'Auth still CONFIGURATION_NOT_FOUND — open Firebase Console → Authentication → Get started → Phone enable',
        );
      } else {
        console.log('getProjectConfig: OK (auth configured)');
      }
    } catch {
      // ignore
    }
  }

  if (oauth.length === 0) {
    process.exit(7);
  }
  console.log('OK — cd flutter && dart run tool/check_firebase_phone.dart');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});