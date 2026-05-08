import mongoose from "mongoose";

const leadSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    jobId: { type: String, required: true, index: true },
    searchQuery: { type: String, required: true },

    // Scraped data
    businessName: { type: String, default: "" },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    website: { type: String, default: "" },
    rating: { type: String, default: "" },
    reviewCount: { type: String, default: "" },

    // AI-enriched data
    businessCategory: { type: String, default: "" },
    services: { type: [String], default: [] },
    summary: { type: String, default: "" },
    leadQuality: {
      type: String,
      enum: ["High", "Medium", "Low", "Unknown"],
      default: "Unknown",
    },
    leadScore: { type: Number, default: 0, min: 0, max: 100 },

    // Status tracking
    enriched: { type: Boolean, default: false },
    enrichmentError: { type: String, default: "" },
  },
  { timestamps: true }
);

// Compound index for efficient user+job queries
leadSchema.index({ userId: 1, jobId: 1 });

const Lead = mongoose.model("Lead", leadSchema);
export default Lead;
