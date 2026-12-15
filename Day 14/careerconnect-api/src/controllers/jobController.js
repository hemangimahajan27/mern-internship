import * as jobService from "../services/jobService.js";
import createController from "../utils/crudController.js";

export const { list, getOne, create, replace, update, remove } = createController(jobService, "Job");
