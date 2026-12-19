const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const User = require("../models/User");
const { ApiError, asyncHandler } = require("../utils/errorHandler");
const {
  isValidEmail,
  normalizePhone,
  isValidNepaliPhone,
  validateRegistration,
} = require("../utils/validators");

const googleClient = new OAuth2Client();

function signToken(user) {
  return jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET || "development-only-secret",
    { expiresIn: process.env.JWT_EXPIRE || "7d" }
  );
}

function publicUser(user) {
  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt,
  };
}

const register = asyncHandler(async (req, res) => {
  validateRegistration(req.body);

  const email = String(req.body.email).trim().toLowerCase();
  const phone = normalizePhone(req.body.phone);

  if (await User.findOne({ $or: [{ email }, { phone }] })) {
    throw new ApiError(409, "An account with this email or phone already exists");
  }

  const user = await User.create({
    fullName: String(req.body.fullName).trim(),
    email,
    phone,
    role: req.body.role,
    password: req.body.password,
  });

  res.status(201).json({
    success: true,
    message: "Account created successfully",
    token: signToken(user),
    data: publicUser(user),
  });
});

const login = asyncHandler(async (req, res) => {
  const { password, email, phone, loginMethod } = req.body;
  if (!password) throw new ApiError(400, "Password is required");

  let query;
  if (loginMethod === "phone" || (!email && phone)) {
    if (!phone) throw new ApiError(400, "Phone number is required");
    query = { phone: normalizePhone(phone) };
  } else {
    if (!email) throw new ApiError(400, "Email address is required");
    if (!isValidEmail(email)) throw new ApiError(400, "Enter a valid email address");
    query = { email: String(email).trim().toLowerCase() };
  }

  const user = await User.findOne(query).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email/phone or password");
  }

  res.status(200).json({
    success: true,
    message: "Logged in successfully",
    token: signToken(user),
    data: publicUser(user),
  });
});

const getGoogleConfig = asyncHandler(async (_req, res) => {
  res.status(200).json({
    success: true,
    enabled: Boolean(process.env.GOOGLE_CLIENT_ID),
    clientId: process.env.GOOGLE_CLIENT_ID || null,
  });
});

const googleLogin = asyncHandler(async (req, res) => {
  const { credential } = req.body;
  const clientId = process.env.GOOGLE_CLIENT_ID;

  if (!clientId) {
    throw new ApiError(503, "Google sign-in is not configured on this server");
  }
  if (!credential) {
    throw new ApiError(400, "Google credential is required");
  }

  let ticket;
  try {
    ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: clientId,
    });
  } catch (_error) {
    throw new ApiError(401, "Google credential is invalid or expired");
  }
  const googleProfile = ticket.getPayload();

  if (!googleProfile?.sub || !googleProfile.email || !googleProfile.email_verified) {
    throw new ApiError(401, "Google account could not be verified");
  }

  const email = googleProfile.email.trim().toLowerCase();
  let user = await User.findOne({
    $or: [{ googleId: googleProfile.sub }, { email }],
  });

  if (user) {
    if (!user.googleId) {
      user.googleId = googleProfile.sub;
      await user.save();
    }
  } else {
    user = await User.create({
      fullName: googleProfile.name || email.split("@")[0],
      email,
      googleId: googleProfile.sub,
      role: "farmer",
    });
  }

  res.status(200).json({
    success: true,
    message: "Signed in with Google",
    token: signToken(user),
    data: publicUser(user),
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, data: publicUser(req.user) });
});

const updateProfile = asyncHandler(async (req, res) => {
  const allowed = ["fullName", "phone", "role"];
  const updates = {};

  for (const field of allowed) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }

  if (updates.fullName !== undefined) {
    updates.fullName = String(updates.fullName).trim();
    if (updates.fullName.length < 2) {
      throw new ApiError(400, "Full name must contain at least 2 characters");
    }
  }

  if (updates.phone !== undefined) {
    updates.phone = normalizePhone(updates.phone);
    if (!isValidNepaliPhone(updates.phone)) {
      throw new ApiError(400, "Enter a valid Nepali mobile number");
    }
  }

  if (updates.role !== undefined && !["farmer", "student", "gardener", "other"].includes(updates.role)) {
    throw new ApiError(400, "Invalid role");
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  }).select("-password");

  res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    data: publicUser(user),
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    throw new ApiError(400, "Current and new passwords are required");
  }
  if (String(newPassword).length < 8) {
    throw new ApiError(400, "New password must be at least 8 characters");
  }

  const user = await User.findById(req.user._id).select("+password");
  if (!(await user.comparePassword(currentPassword))) {
    throw new ApiError(401, "Current password is incorrect");
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: "Password changed successfully",
    token: signToken(user),
  });
});

module.exports = {
  register,
  login,
  getGoogleConfig,
  googleLogin,
  getMe,
  updateProfile,
  changePassword,
};