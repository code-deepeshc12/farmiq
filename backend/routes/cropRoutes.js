const express = require("express");
const protect = require("../middleware/authMiddleware");
const {
  getCrops,
  getCrop,
  createCrop,
  updateCrop,
  deleteCrop,
} = require("../controllers/cropController");

const router = express.Router();
router.use(protect);
router.route("/").get(getCrops).post(createCrop);
router.route("/:id").get(getCrop).put(updateCrop).patch(updateCrop).delete(deleteCrop);

module.exports = router;