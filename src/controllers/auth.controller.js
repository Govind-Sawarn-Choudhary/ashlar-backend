const asyncHandler = require('../utils/asyncHandler');
const { sendOtp, verifyOtp } = require('../services/otp.service');
const { verifyFirebasePhoneIdToken } = require('../services/firebasePhoneAuth.service');
const { signUserToken } = require('../services/token.service');
const {
  getUserByPhoneAndRole,
  createUser,
  buildLawyerAuthPayload,
} = require('../services/lawyer.service');
const { buildUserAuthPayload } = require('../services/user.service');

const sendOtpHandler = asyncHandler(async (req, res) => {
  const { phone, role } = req.body;

  if (!phone || !role) {
    return res.status(400).json({ error: 'phone and role are required' });
  }

  if (!['lawyer', 'user'].includes(role)) {
    return res.status(400).json({ error: 'role must be lawyer or user' });
  }

  const result = sendOtp(phone);
  res.json(result);
});

const verifyOtpHandler = asyncHandler(async (req, res) => {
  const { phone, otp, role, idToken } = req.body;

  if (!phone || !role) {
    return res.status(400).json({ error: 'phone and role are required' });
  }

  if (!['lawyer', 'user'].includes(role)) {
    return res.status(400).json({ error: 'role must be lawyer or user' });
  }

  const firebaseToken =
    typeof idToken === 'string' && idToken.trim().length > 0
      ? idToken.trim()
      : null;

  if (firebaseToken) {
    await verifyFirebasePhoneIdToken(firebaseToken, phone);
  } else {
    if (!otp) {
      return res.status(400).json({
        error: 'otp is required (or send idToken from Firebase Phone Auth)',
      });
    }
    verifyOtp(phone, otp);
  }

  let user = getUserByPhoneAndRole(phone, role);
  const isNewUser = !user;

  if (!user) {
    user = createUser(phone, role);
  }

  const token = signUserToken(user);

  if (role === 'lawyer') {
    const payload = buildLawyerAuthPayload(user);
    return res.json({
      token,
      isNewUser,
      ...payload,
    });
  }

  const payload = buildUserAuthPayload(user);

  res.json({
    token,
    isNewUser,
    ...payload,
  });
});

module.exports = {
  sendOtpHandler,
  verifyOtpHandler,
};
