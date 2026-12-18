const express = require("express");
const protect = require("../middleware/authMiddleware");
const {
  getHarvests,
  getHarvest,
  createHarvest,
  updateHarvest,
  deleteHarvest,
} = require("../controllers/harvestController");

const router = express.Router();
router.use(protect);
router.route("/").get(getHarvests).post(createHarvest);
router.route("/:id").get(getHarvest).put(updateHarvest).patch(updateHarvest).delete(deleteHarvest);

module.exports = router;