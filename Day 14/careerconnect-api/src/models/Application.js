import mongoose from "mongoose";
import Candidate from "./Candidate.js";
import Job from "./Job.js";
import { CANDIDATE_STATUSES } from "./Candidate.js";
import { baseTransform, splitReference } from "./toJSONOptions.js";

const applicationSchema = new mongoose.Schema(
  {
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Candidate",
      required: [true, "candidateId is required"],
      validate: {
        validator: async (value) => Boolean(await Candidate.exists({ _id: value })),
        message: "candidateId must reference an existing candidate",
      },
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: [true, "jobId is required"],
      validate: {
        validator: async (value) => Boolean(await Job.exists({ _id: value })),
        message: "jobId must reference an existing job",
      },
    },
    status: {
      type: String,
      enum: { values: CANDIDATE_STATUSES, message: `Status must be one of: ${CANDIDATE_STATUSES.join(", ")}` },
      default: "Applied",
    },
    appliedAt: { type: Date, default: Date.now },
    coverLetter: { type: String, trim: true, maxlength: [5000, "Cover letter cannot exceed 5000 characters"] },
    resumeFilename: { type: String, trim: true, maxlength: [200, "Resume filename cannot exceed 200 characters"] },
    trackingCounter: { type: Number, default: 0, min: [0, "Tracking counter cannot be negative"] },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform(doc, ret) {
        baseTransform(doc, ret);
        splitReference(ret, "candidateId", "candidate", ["name", "email", "currentPosition", "location", "status"]);
        splitReference(ret, "jobId", "job", ["title", "location", "employmentType", "status", "company"]);
        return ret;
      },
    },
  }
);

// A candidate can apply to the same job only once.
applicationSchema.index({ candidateId: 1, jobId: 1 }, { unique: true });
applicationSchema.index({ jobId: 1 });

export default mongoose.model("Application", applicationSchema);
