import { Router } from "express";
import validateObjectId from "../middleware/validateObjectId.js";
import * as controller from "../controllers/companyController.js";

const router = Router();

// Runs for every route below that contains ":id".
router.param("id", validateObjectId);

router.route("/").get(controller.list).post(controller.create);

router.route("/:id").get(controller.getOne).patch(controller.update).delete(controller.remove);

export default router;
