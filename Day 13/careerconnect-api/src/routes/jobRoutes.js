import { Router } from "express";
import validateId from "../middleware/validateId.js";
import {
  createJob,
  deleteJob,
  getJob,
  listJobs,
  replaceJob,
  updateJob,
} from "../controllers/jobController.js";

const router = Router();

// Runs for every route below that contains ":id".
router.param("id", validateId);

router.route("/").get(listJobs).post(createJob);

router.route("/:id").get(getJob).put(replaceJob).patch(updateJob).delete(deleteJob);

export default router;
