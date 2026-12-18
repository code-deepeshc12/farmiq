const Crop = require("../models/Crop");
const createCrudController = require("../utils/crudController");

const crud = createCrudController(Crop, "crops", "Crop");

module.exports = {
  getCrops: crud.getAll,
  getCrop: crud.getOne,
  createCrop: crud.create,
  updateCrop: crud.update,
  deleteCrop: crud.remove,
};