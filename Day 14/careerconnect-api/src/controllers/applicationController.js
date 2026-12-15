import * as applicationService from "../services/applicationService.js";
import createController from "../utils/crudController.js";

// Applications have no PUT endpoint: a status change is a PATCH.
export const { list, getOne, create, update, remove } = createController(applicationService, "Application");
