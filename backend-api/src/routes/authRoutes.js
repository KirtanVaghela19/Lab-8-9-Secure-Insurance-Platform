import { Router } from "express";
import { authController } from "../controllers/authController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { handleValidation } from "../middleware/validationMiddleware.js";
import { loginValidator } from "../validators/authValidator.js";

const router = Router();

router.get("/health", authController.health);
router.post("/login", loginValidator, handleValidation, authController.login);

// Logout invalidates the caller's JWT so it cannot be reused after this call.
router.post("/logout", authenticate, authController.logout);

export default router;