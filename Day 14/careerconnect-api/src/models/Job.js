import mongoose from "mongoose";
import Company from "./Company.js";
import { baseTransform, splitReference } from "./toJSONOptions.js";

export const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract", "Internship"];
export const JOB_STATUSES = ["Open", "Closed"];

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [120, "Title cannot exceed 120 characters"],
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: [true, "companyId is required"],
      validate: {
        validator: async (value) => Boolean(await Company.exists({ _id: value })),
        message: "companyId must reference an existing company",
      },
    },
    location: { type: String, required: [true, "Location is required"], trim: true },
    employmentType: {
      type: String,
      required: [true, "Employment type is required"],
      enum: { values: EMPLOYMENT_TYPES, message: `Employment type must be one of: ${EMPLOYMENT_TYPES.join(", ")}` },
    },
    experienceMin: { type: Number, required: [true, "Minimum experience is required"], min: [0, "Minimum experience cannot be negative"] },
    experienceMax: {
      type: Number,
      required: [true, "Maximum experience is required"],
      min: [0, "Maximum experience cannot be negative"],
      validate: {
        // `this` is the job being saved, so the two numbers can be compared.
        validator(value) {
          return this.experienceMin === undefined || value >= this.experienceMin;
        },
        message: "Maximum experience cannot be less than minimum experience",
      },
    },
    salaryMin: { type: Number, required: [true, "Minimum salary is required"], min: [0, "Minimum salary cannot be negative"] },
    salaryMax: {
      type: Number,
      required: [true, "Maximum salary is required"],
      min: [0, "Maximum salary cannot be negative"],
      validate: {
        validator(value) {
          return this.salaryMin === undefined || value >= this.salaryMin;
        },
        message: "Maximum salary cannot be less than minimum salary",
      },
    },
    skills: {
      type: [{ type: String, trim: true }],
      validate: {
        validator: (skills) => skills.length > 0 && skills.every((skill) => skill.length > 0),
        message: "A job needs at least one skill and skills cannot be empty",
      },
    },
    status: {
      type: String,
      enum: { values: JOB_STATUSES, message: `Status must be one of: ${JOB_STATUSES.join(", ")}` },
      default: "Open",
    },
    description: { type: String, trim: true, maxlength: [2000, "Description cannot exceed 2000 characters"] },
    postedAt: { type: Date, default: Date.now },
    closedAt: { type: Date },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform(doc, ret) {
        baseTransform(doc, ret);
        // Populated company -> `company: { id, name, industry, location }`
        splitReference(ret, "companyId", "company", ["name", "industry", "location"]);
        return ret;
      },
    },
  }
);

// Keep closedAt in step with the status.
jobSchema.pre("save", function setClosedAt(next) {
  if (this.isModified("status")) {
    this.closedAt = this.status === "Closed" ? this.closedAt || new Date() : undefined;
  }
  next();
});

jobSchema.index({ location: 1 });
jobSchema.index({ companyId: 1 });
jobSchema.index({ status: 1, postedAt: -1 });

export default mongoose.model("Job", jobSchema);
