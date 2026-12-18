const Harvest = require("../models/Harvest");
const createCrudController = require("../utils/crudController");

const crud = createCrudController(Harvest, "harvest records", "Harvest record");

module.exports = {
  getHarvests: crud.getAll,
  getHarvest: crud.getOne,
  createHarvest: crud.create,
  updateHarvest: crud.update,
  deleteHarvest: crud.remove,
};