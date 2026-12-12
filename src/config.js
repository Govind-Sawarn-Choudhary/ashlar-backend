const fs = require('fs');
const path = require('path');

require('dotenv').config();

function resolveFirebaseServiceAccountJson() {
  const fromEnv = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (fromEnv && String(fromEnv).trim().length > 0) {
    return String(fromEnv).trim();
  }

  const candidates = [
    process.env.FIREBASE_SERVICE_ACCOUNT_PATH,
    path.join(__dirname, '..', '.firebase-service-account.json'),
  ].filter(Boolean);

  for (const filePath of candidates) {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf8').trim();
        if (raw.length > 0) {
          return raw;
        }
      }
    } catch (_) {
      // try next path
    }
  }

  return '';
}

const config = {
  port: Number(process.env.PORT) || 3000,
  jwtSecret: process.env.JWT_SECRET || 'dev-jwt-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '30d',
  tempOtpPhone: process.env.TEMP_OTP_PHONE || '8521429014',
  tempOtpCode: process.env.TEMP_OTP_CODE || '123456',
  /** strict = single test phone; staging = any phone accepts TEMP_OTP_CODE (pre-DLT deploys) */
  otpMode: (process.env.OTP_MODE || 'staging').toLowerCase(),
  /** staging = dev-only direct credit; default razorpay for real clients */
  walletTopupMode: (process.env.WALLET_TOPUP_MODE || 'razorpay').toLowerCase(),
  adminEmail: process.env.ADMIN_EMAIL || 'admin@ashlarlaw.com',
  adminPassword: process.env.ADMIN_PASSWORD || 'admin123',
  uploadsDir: 'uploads',
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  razorpayEnabled: Boolean(
    process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET,
  ),
  agoraAppId: process.env.AGORA_APP_ID || '',
  agoraAppCertificate: process.env.AGORA_APP_CERTIFICATE || '',
  agoraChatAppKey: process.env.AGORA_CHAT_APP_KEY || '',
  webrtcTurnUrl: process.env.WEBRTC_TURN_URL || '',
  webrtcTurnUsername: process.env.WEBRTC_TURN_USERNAME || '',
  webrtcTurnCredential: process.env.WEBRTC_TURN_CREDENTIAL || '',
  /** Firebase Admin service account JSON string for FCM (push when app killed) */
  firebaseServiceAccountJson: resolveFirebaseServiceAccountJson(),
};

module.exports = config;
