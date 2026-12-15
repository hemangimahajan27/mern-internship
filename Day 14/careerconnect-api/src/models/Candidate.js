import mongoose from "mongoose";
import { toJSONOptions } from "./toJSONOptions.js";

export const CANDIDATE_STATUSES = ["Applied", "Shortlisted", "Interview", "Rejected", "Hired"];

const candidateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // creates a unique index: the database itself refuses duplicates
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Email must be a valid email address"],
    },
    phone: {
      type: String,
      trim: true,
      match: [/^\+?[0-9\s-]{10,15}$/, "Phone must contain 10 to 15 digits"],
    },
    location: { type: String, required: [true, "Location is required"], trim: true },
    experience: {
      type: Number,
      required: [true, "Experience is required"],
      min: [0, "Experience cannot be negative"],
      max: [50, "Experience cannot be more than 50 years"],
    },
    currentPosition: { type: String, required: [true, "Current position is required"], trim: true },
    skills: {
      type: [{ type: String, trim: true }],
      default: [],
      validate: {
        validator: (skills) => skills.every((skill) => skill.length > 0),
        message: "Skills cannot contain empty values",
      },
    },
    status: {
      type: String,
      enum: { values: CANDIDATE_STATUSES, message: `Status must be one of: ${CANDIDATE_STATUSES.join(", ")}` },
      default: "Applied",
    },
    appliedAt: { type: Date, default: Date.now },
  },
  { timestamps: true, toJSON: toJSONOptions } // adds createdAt and updatedAt automatically
);

candidateSchema.index({ status: 1 });
candidateSchema.index({ location: 1 });
candidateSchema.index({ appliedAt: -1 });

export default mongoose.model("Candidate", candidateSchema);
