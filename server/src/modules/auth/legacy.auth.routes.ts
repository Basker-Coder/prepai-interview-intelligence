import { Router } from "express";
import { authenticate } from "../../middleware/auth";
import { legacyRegister, legacyLogin, legacyMe } from "./legacy.auth.controller";

const router = Router();

router.post("/register", ...legacyRegister);
router.post("/login", ...legacyLogin);
router.get("/me", authenticate, legacyMe);

export default router;
