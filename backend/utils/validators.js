const { ApiError } = require("./errorHandler");

function requireFields(body, fields) {
  const missing = fields.filter((field) => {
    const value = body[field];
    return value === undefined || value === null || String(value).trim() === "";
  });
  if (missing.length) {
    throw new ApiError(400, `Missing required fields: ${missing.join(", ")}`);
  }
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

function normalizePhone(phone) {
  return String(phone || "").replace(/[^\d+]/g, "");
}

function isValidNepaliPhone(phone) {
  return /^(?:\+977[- ]?)?9[678]\d{8}$/.test(String(phone || "").trim());
}

function validateRegistration(body) {
  requireFields(body, ["fullName", "email", "phone", "role", "password", "confirmPassword"]);
  if (!isValidEmail(body.email)) throw new ApiError(400, "Enter a valid email address");
  if (!isValidNepaliPhone(normalizePhone(body.phone))) {
    throw new ApiError(400, "Enter a valid Nepali mobile number");
  }
  if (String(body.password).length < 8) {
    throw new ApiError(400, "Password must be at least 8 characters");
  }
  if (body.password !== body.confirmPassword) {
    throw new ApiError(400, "Passwords do not match");
  }
}

module.exports = {
  requireFields,
  isValidEmail,
  normalizePhone,
  isValidNepaliPhone,
  validateRegistration,
};