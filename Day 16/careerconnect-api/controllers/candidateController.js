const Candidate = require("../models/Candidate");
const { AppError } = require("../middleware/errorMiddleware");

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/candidates?search=&status=&page=&limit=  (recruiter/admin)
exports.getCandidates = async (req, res, next) => {
  try {
    const filter = {};
    const { search, status } = req.query;
    if (typeof status === "string" && status) filter.status = status;
    if (typeof search === "string" && search.trim()) {
      const re = new RegExp(esc(search.trim()), "i");
      filter.$or = [{ name: re }, { position: re }, { skills: re }];
    }
    const expMin = req.query.experienceMin, expMax = req.query.experienceMax;
    if ((typeof expMin === "string" && expMin !== "") || (typeof expMax === "string" && expMax !== "")) {
      filter.experience = {};
      if (expMin !== undefined && expMin !== "") {
        if (Number.isNaN(Number(expMin))) throw new AppError("experienceMin must be a number", 400, "VALIDATION_ERROR", { experienceMin: "Must be a number" });
        filter.experience.$gte = Number(expMin);
      }
      if (expMax !== undefined && expMax !== "") {
        if (Number.isNaN(Number(expMax))) throw new AppError("experienceMax must be a number", 400, "VALIDATION_ERROR", { experienceMax: "Must be a number" });
        filter.experience.$lte = Number(expMax);
      }
    }
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
    const [total, candidates] = await Promise.all([
      Candidate.countDocuments(filter),
      Candidate.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    ]);
    res.json({ success: true, candidates, pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 } });
  } catch (err) {
    next(err);
  }
};

// POST /api/candidates (recruiter/admin). Only whitelisted fields; userId and timestamps cannot be set by the client.
exports.createCandidate = async (req, res, next) => {
  try {
    const b = req.body || {};
    const data = {};
    for (const k of ["name", "email", "phone", "position", "experience", "location"]) if (b[k] !== undefined) data[k] = b[k];
    if (b.skills !== undefined) data.skills = Array.isArray(b.skills) ? b.skills.map(String) : String(b.skills).split(",").map((x) => x.trim()).filter(Boolean);
    if (b.status !== undefined) data.status = b.status; // validated by the enum
    const candidate = await Candidate.create(data);
    res.status(201).json({ success: true, message: "Candidate created", candidate });
  } catch (err) {
    next(err);
  }
};

exports.getCandidate = async (req, res, next) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) throw new AppError("Candidate not found", 404, "NOT_FOUND");
    res.json({ success: true, candidate });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/candidates/:id (status only for this day)
exports.updateCandidate = async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!Candidate.schema.path("status").enumValues.includes(status)) throw new AppError("Invalid status", 400, "VALIDATION_ERROR", { status: "Invalid status" });
    const candidate = await Candidate.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true });
    if (!candidate) throw new AppError("Candidate not found", 404, "NOT_FOUND");
    res.json({ success: true, candidate });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/candidates/:id (admin)
exports.deleteCandidate = async (req, res, next) => {
  try {
    const candidate = await Candidate.findByIdAndDelete(req.params.id);
    if (!candidate) throw new AppError("Candidate not found", 404, "NOT_FOUND");
    res.json({ success: true, message: "Candidate deleted" });
  } catch (err) {
    next(err);
  }
};
