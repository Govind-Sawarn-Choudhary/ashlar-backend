const admin = require('firebase-admin');
const { tryInitFirebase } = require('./pushNotification.service');

function normalizeIndianPhone10(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 10) {
    return digits;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits;
}

function phoneFromDecodedToken(decoded) {
  const direct = decoded.phone_number;
  if (direct && typeof direct === 'string') {
    return normalizeIndianPhone10(direct);
  }
  return normalizeIndianPhone10('');
}

/**
 * Verifies Firebase Phone Auth ID token and ensures it matches the app-supplied 10-digit phone.
 */
async function verifyFirebasePhoneIdToken(idToken, expectedPhone10) {
  if (!tryInitFirebase()) {
    const error = new Error(
      'Firebase phone login is not configured on the server (FIREBASE_SERVICE_ACCOUNT_JSON).',
    );
    error.status = 503;
    throw error;
  }

  const expected = normalizeIndianPhone10(expectedPhone10);
  if (expected.length !== 10) {
    const error = new Error('Phone number must be exactly 10 digits');
    error.status = 400;
    throw error;
  }

  let decoded;
  try {
    decoded = await admin.auth().verifyIdToken(idToken);
  } catch (err) {
    const error = new Error('Invalid or expired Firebase login. Please request a new OTP.');
    error.status = 401;
    throw error;
  }

  const tokenPhone = phoneFromDecodedToken(decoded);
  if (tokenPhone.length !== 10 || tokenPhone !== expected) {
    const error = new Error('Phone number does not match Firebase verification');
    error.status = 401;
    throw error;
  }

  return decoded;
}

module.exports = {
  verifyFirebasePhoneIdToken,
  normalizeIndianPhone10,
};