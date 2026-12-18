const Plant = require("../models/Plant");
const createCrudController = require("../utils/crudController");

const crud = createCrudController(Plant, "plants", "Plant record");

module.exports = {
  getPlants: crud.getAll,
  getPlant: crud.getOne,
  createPlant: crud.create,
  updatePlant: crud.update,
  deletePlant: crud.remove,
};