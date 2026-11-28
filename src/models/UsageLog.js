// Defines the "UsageLog" collection: one document per request made with a key.
// Later this powers the usage endpoint (requests per day, per endpoint).

import mongoose from "mongoose";

const usageLogSchema = new mongoose.Schema(
  {
    apiKeyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ApiKey",
      required: true,
    },
    endpoint: { type: String, required: true },
    statusCode: { type: Number, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } } // only need createdAt
);

// Speeds up "show me this key's recent usage" queries.
usageLogSchema.index({ apiKeyId: 1, createdAt: -1 });

// Automatically delete log entries after 30 days, so the collection
// cannot grow forever. MongoDB runs this cleanup in the background.
usageLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });

export const UsageLog =
  mongoose.models.UsageLog || mongoose.model("UsageLog", usageLogSchema);