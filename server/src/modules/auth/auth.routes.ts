import { Router } from "express";
import { AuthController } from "./auth.controller";
import { validate } from "../../middleware/validate";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "./auth.validation";
import { authenticate } from "../../middleware/auth";
import { authLimiter } from "../../middleware/rateLimiter";
import { z } from "zod";

const router = Router();

router.use(authLimiter);

router.post("/register", validate(registerSchema), AuthController.register);
router.post("/login", validate(loginSchema), AuthController.login);
router.post("/refresh", AuthController.refresh);
router.post("/logout", AuthController.logout);
router.post("/logout-all", authenticate, AuthController.logoutAll);
router.get("/me", authenticate, AuthController.me);
router.post("/verify-email", validate(verifyEmailSchema), AuthController.verifyEmail);
router.post(
  "/resend-verification",
  validate(z.object({ email: z.string().email() })),
  AuthController.resendVerification
);
router.post(
  "/forgot-password",
  validate(forgotPasswordSchema),
  AuthController.forgotPassword
);
router.post(
  "/reset-password",
  validate(resetPasswordSchema),
  AuthController.resetPassword
);

export default router;
