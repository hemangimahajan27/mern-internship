import { Router } from "express";
import validateObjectId from "../middleware/validateObjectId.js";
import * as controller from "../controllers/candidateController.js";

const router = Router();

router.param("id", validateObjectId);

router.route("/").get(controller.list).post(controller.create);

router.route("/:id").get(controller.getOne).put(controller.replace).patch(controller.update).delete(controller.remove);

export default router;
