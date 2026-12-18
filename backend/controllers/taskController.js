const Task = require("../models/Task");
const createCrudController = require("../utils/crudController");

const crud = createCrudController(Task, "tasks", "Task");

module.exports = {
  getTasks: crud.getAll,
  getTask: crud.getOne,
  createTask: crud.create,
  updateTask: crud.update,
  deleteTask: crud.remove,
};