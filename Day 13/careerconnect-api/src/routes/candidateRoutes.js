import { Router } from "express";
import validateId from "../middleware/validateId.js";
import {
  createCandidate,
  deleteCandidate,
  getCandidate,
  listCandidates,
  replaceCandidate,
  updateCandidate,
} from "../controllers/candidateController.js";

const router = Router();

router.param("id", validateId);

router.route("/").get(listCandidates).post(createCandidate);

router.route("/:id").get(getCandidate).put(replaceCandidate).patch(updateCandidate).delete(deleteCandidate);

export default router;
