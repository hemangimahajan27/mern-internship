import * as companyService from "../services/companyService.js";
import createController from "../utils/crudController.js";

export const { list, getOne, create, update, remove } = createController(companyService, "Company");
