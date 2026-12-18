const Soil = require("../models/Soil");
const createCrudController = require("../utils/crudController");

const crud = createCrudController(Soil, "soil records", "Soil record");

module.exports = {
  getSoilRecords: crud.getAll,
  getSoilRecord: crud.getOne,
  createSoilRecord: crud.create,
  updateSoilRecord: crud.update,
  deleteSoilRecord: crud.remove,
};