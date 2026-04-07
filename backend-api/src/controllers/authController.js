import { authService } from "../services/authService.js";
import { tokenService } from "../services/tokenService.js";
import { successResponse } from "../utils/apiResponse.js";

export const authController = {
  async login(req, res, next) {
    try {
      const result = await authService.login(req.body.username, req.body.password);
      return successResponse(res, result, "Login successful");
    } catch (error) {
      next(error);
    }
  },

  /**
   * POST /auth/logout  (requires a valid Bearer token)
   *
   * Blacklists the current token's jti so it is rejected by authMiddleware
   * on any subsequent request, even before the token's natural expiry.
   */
  async logout(req, res, next) {
    try {
      const payload = req.tokenPayload;

      if (payload?.jti && payload?.exp) {
        await tokenService.blacklistToken(payload.jti, payload.exp);
      }

      return successResponse(res, null, "Logged out successfully");
    } catch (error) {
      next(error);
    }
  },

  health(req, res) {
    return successResponse(res, { status: "UP" }, "Backend healthy");
  }
};