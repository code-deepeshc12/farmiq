const express = require("express");
const {
  register,
  login,
  getGoogleConfig,
  googleLogin,
  getMe,
  updateProfile,
  changePassword,
} = require("../controllers/authController");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/google/config", getGoogleConfig);
router.post("/google", googleLogin);
router.get("/me", protect, getMe);
router.put("/profile", protect, updateProfile);
router.put("/password", protect, changePassword);
router.post("/logout", (_req, res) => {
  res.status(200).json({ success: true, message: "Logged out successfully" });
});

module.exports = router;