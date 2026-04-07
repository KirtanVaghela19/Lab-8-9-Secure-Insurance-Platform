import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import { env } from "../config/env.js";
import { TokenBlacklist } from "../models/TokenBlacklist.js";

export const tokenService = {
  /**
   * Issue a signed access token.  Each token carries a unique `jti` so it
   * can be individually invalidated at logout time.
   */
  generateAccessToken(user) {
    const jti = uuidv4();
    return jwt.sign(
      {
        userId: String(user._id),
        jti
      },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn }
    );
  },

  /**
   * Decode a token WITHOUT verifying the signature.
   * Used internally when we already hold a valid, verified payload.
   */
  decodeToken(token) {
    return jwt.decode(token);
  },

  /**
   * Add a token's jti to the blacklist so subsequent requests with this
   * token are rejected by the auth middleware.
   * @param {string} jti   - the unique token id from the JWT payload
   * @param {number} exp   - Unix epoch seconds when the token expires
   */
  async blacklistToken(jti, exp) {
    const expiresAt = new Date(exp * 1000); // convert epoch seconds → Date
    await TokenBlacklist.updateOne(
      { jti },
      { $setOnInsert: { jti, expiresAt } },
      { upsert: true }
    );
  },

  /**
   * Returns true when the given jti has been blacklisted (i.e. the user
   * has already logged out with this token).
   * @param {string} jti
   */
  async isTokenBlacklisted(jti) {
    const entry = await TokenBlacklist.findOne({ jti }).lean();
    return Boolean(entry);
  }
};