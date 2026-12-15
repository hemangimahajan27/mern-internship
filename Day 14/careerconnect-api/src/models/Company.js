import mongoose from "mongoose";
import { toJSONOptions } from "./toJSONOptions.js";

export const COMPANY_SIZES = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"];

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      unique: true,
      minlength: [2, "Company name must be at least 2 characters"],
      maxlength: [100, "Company name cannot exceed 100 characters"],
    },
    industry: { type: String, required: [true, "Industry is required"], trim: true },
    location: { type: String, required: [true, "Location is required"], trim: true },
    website: {
      type: String,
      trim: true,
      match: [/^https?:\/\/\S+$/i, "Website must start with http:// or https://"],
    },
    companySize: {
      type: String,
      enum: { values: COMPANY_SIZES, message: `Company size must be one of: ${COMPANY_SIZES.join(", ")}` },
    },
    description: { type: String, trim: true, maxlength: [1000, "Description cannot exceed 1000 characters"] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, toJSON: toJSONOptions }
);

companySchema.index({ industry: 1 });

export default mongoose.model("Company", companySchema);
