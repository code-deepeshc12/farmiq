const express = require("express");
const protect = require("../middleware/authMiddleware");
const {
  getPlants,
  getPlant,
  createPlant,
  updatePlant,
  deletePlant,
} = require("../controllers/plantController");

const router = express.Router();
router.use(protect);
router.route("/").get(getPlants).post(createPlant);
router.route("/:id").get(getPlant).put(updatePlant).patch(updatePlant).delete(deletePlant);

module.exports = router;