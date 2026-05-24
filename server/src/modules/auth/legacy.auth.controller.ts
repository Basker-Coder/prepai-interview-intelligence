import { Request, Response } from "express";
import { z } from "zod";
import { asyncHandler } from "../../utils/asyncHandler";
import { AuthService } from "./auth.service";
import { validate } from "../../middleware/validate";

const legacyRegisterSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const legacyLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const splitName = (name: string) => {
  const parts = name.trim().split(/\s+/);
  return {
    firstName: parts[0] || "User",
    lastName: parts.slice(1).join(" ") || "User",
  };
};

/** PrepAI / legacy client: POST /api/auth/register { name, email, password } */
export const legacyRegister = [
  validate(legacyRegisterSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const { name, email, password } = req.body as z.infer<typeof legacyRegisterSchema>;
    const { firstName, lastName } = splitName(name);

    const result = await AuthService.register({
      email,
      password,
      firstName,
      lastName,
    });

    res.status(201).json({
      message: "Account created successfully",
      token: result.accessToken,
      user: {
        id: result.user.id,
        name: `${result.user.firstName} ${result.user.lastName}`.trim(),
        email: result.user.email,
      },
    });
  }),
];

/** PrepAI / legacy client: POST /api/auth/login */
export const legacyLogin = [
  validate(legacyLoginSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const result = await AuthService.login(email, password, req.ip);

    res.json({
      token: result.accessToken,
      user: {
        id: result.user.id,
        name: `${result.user.firstName} ${result.user.lastName}`.trim(),
        email: result.user.email,
      },
    });
  }),
];

/** PrepAI / legacy client: GET /api/auth/me */
export const legacyMe = asyncHandler(async (req: Request, res: Response) => {
  const user = await AuthService.getMe(req.user!.id);
  res.json({
    id: user.id,
    name: `${user.firstName} ${user.lastName}`.trim(),
    email: user.email,
    role: user.role,
    specialization: user.specialization,
  });
});
