const router = require("express").Router();
const c = require("../controllers/candidateController");
const { protect } = require("../middleware/authMiddleware");
const authorize = require("../middleware/authorize");

router.use(protect);
router.get("/", authorize("recruiter", "admin"), c.getCandidates);
router.post("/", authorize("recruiter", "admin"), c.createCandidate);
router.get("/:id", authorize("recruiter", "admin"), c.getCandidate);
router.patch("/:id", authorize("recruiter", "admin"), c.updateCandidate);
router.delete("/:id", authorize("admin"), c.deleteCandidate);

module.exports = router;
