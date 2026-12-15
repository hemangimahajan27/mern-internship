import * as candidateService from "../services/candidateService.js";
import createController from "../utils/crudController.js";

export const { list, getOne, create, replace, update, remove } = createController(candidateService, "Candidate");
