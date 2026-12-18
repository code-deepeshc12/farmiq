const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { ApiError, asyncHandler } = require("../utils/errorHandler");

const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  } else if (req.cookies?.token) {
    token = req.cookies.token;
  }

  if (!token) {
    throw new ApiError(401, "Authentication required");
  }

  const decoded = jwt.verify(
    token,
    process.env.JWT_SECRET || "development-only-secret"
  );
  const user = await User.findById(decoded.id).select("-password");

  if (!user) {
    throw new ApiError(401, "User account no longer exists");
  }

  req.user = user;
  next();
});

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ApiError(403, "You are not allowed to perform this action"));
    }
    next();
  };
}

module.exports = protect;
module.exports.protect = protect;
module.exports.authorize = authorize;