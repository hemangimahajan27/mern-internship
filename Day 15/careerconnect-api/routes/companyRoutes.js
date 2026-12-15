const router = require("express").Router();
const Company = require("../models/Company");
const Job = require("../models/Job");
const { protect } = require("../middleware/authMiddleware");
const authorize = require("../middleware/authorize");
const { AppError } = require("../middleware/errorMiddleware");

const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);
const fields = (b = {}) => Object.fromEntries(["name", "industry", "location", "website"].filter((k) => b[k] !== undefined).map((k) => [k, b[k]]));

router.get("/", wrap(async (req, res) => res.json({ success: true, companies: await Company.find().sort("name") })));
router.post("/", protect, authorize("recruiter", "admin"), wrap(async (req, res) => res.status(201).json({ success: true, company: await Company.create(fields(req.body)) })));
router.patch("/:id", protect, authorize("admin"), wrap(async (req, res) => {
  const company = await Company.findByIdAndUpdate(req.params.id, fields(req.body), { new: true, runValidators: true });
  if (!company) throw new AppError("Company not found", 404, "NOT_FOUND");
  res.json({ success: true, company });
}));
router.delete("/:id", protect, authorize("admin"), wrap(async (req, res) => {
  if (await Job.exists({ company: req.params.id })) throw new AppError("Company still has jobs and cannot be deleted", 409, "HAS_JOBS");
  const company = await Company.findByIdAndDelete(req.params.id);
  if (!company) throw new AppError("Company not found", 404, "NOT_FOUND");
  res.json({ success: true, message: "Company deleted" });
}));

module.exports = router;
