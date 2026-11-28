// Defines the "ApiKey" collection: one document per API key a developer creates.
// We never store the real key, only its SHA-256 hash (keyHash).
// The prefix is a short, harmless part of the key so users can recognize
// their keys in a list without us revealing the full secret.

import mongoose from "mongoose";

const apiKeySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    ownerEmail: { type: String, required: true, index: true },
    prefix: { type: String, required: true },
    keyHash: { type: String, required: true, unique: true },
    rateLimit: { type: Number, default: 60 }, // allowed requests per minute
    revokedAt: { type: Date, default: null }, // set when the key is revoked
    lastUsedAt: { type: Date, default: null },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

// `mongoose.models.ApiKey ||` stops "model already exists" errors when
// Next.js reloads this file during development.
export const ApiKey =
  mongoose.models.ApiKey || mongoose.model("ApiKey", apiKeySchema);