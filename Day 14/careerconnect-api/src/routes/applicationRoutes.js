import { Router } from "express";
import validateObjectId from "../middleware/validateObjectId.js";
import * as controller from "../controllers/applicationController.js";

const router = Router();

router.param("id", validateObjectId);

router.route("/").get(controller.list).post(controller.create);

router.route("/:id").get(controller.getOne).patch(controller.update).delete(controller.remove);

export default router;
