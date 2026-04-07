import mongoose from "mongoose";

/**
 * Stores invalidated JWT IDs (jti) so the auth middleware can reject
 * tokens that have been explicitly logged out.  A TTL index on expiresAt
 * makes MongoDB automatically purge each document once the original token
 * would have expired anyway, so the collection never grows unboundedly.
 */
const tokenBlacklistSchema = new mongoose.Schema(
  {
    jti: { type: String, required: true, unique: true, index: true },
    expiresAt: { type: Date, required: true }
  },
  { timestamps: false }
);

// MongoDB removes the document automatically when expiresAt is reached.
tokenBlacklistSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const TokenBlacklist = mongoose.model("TokenBlacklist", tokenBlacklistSchema);
