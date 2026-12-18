const express = require("express");
const protect = require("../middleware/authMiddleware");
const {
  getSoilRecords,
  getSoilRecord,
  createSoilRecord,
  updateSoilRecord,
  deleteSoilRecord,
} = require("../controllers/soilController");

const router = express.Router();
router.use(protect);
router.route("/").get(getSoilRecords).post(createSoilRecord);
router.route("/:id").get(getSoilRecord).put(updateSoilRecord).patch(updateSoilRecord).delete(deleteSoilRecord);

module.exports = router;