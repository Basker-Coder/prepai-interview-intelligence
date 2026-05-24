import { Request, Response } from "express";
import { AuthService } from "./auth.service";
import { asyncHandler } from "../../utils/asyncHandler";
import { sendSuccess } from "../../utils/response";
import { logActivity } from "../../services/activity.service";

const REFRESH_COOKIE = "refreshToken";
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
};

const setRefreshCookie = (res: Response, token: string) => {
  res.cookie(REFRESH_COOKIE, token, COOKIE_OPTIONS);
};

const clearRefreshCookie = (res: Response) => {
  res.clearCookie(REFRESH_COOKIE, { path: "/api/auth" });
};

const getRefreshFromRequest = (req: Request): string | undefined =>
  req.cookies?.[REFRESH_COOKIE] ?? req.body?.refreshToken;

export class AuthController {
  static register = asyncHandler(async (req: Request, res: Response) => {
    const result = await AuthService.register(req.body);
    setRefreshCookie(res, result.refreshToken);
    await logActivity(req, "register", "user", String(result.user.id));
    sendSuccess(res, 201, "Registration successful", {
      user: result.user,
      accessToken: result.accessToken,
    });
  });

  static login = asyncHandler(async (req: Request, res: Response) => {
    const result = await AuthService.login(
      req.body.email,
      req.body.password,
      req.ip
    );
    setRefreshCookie(res, result.refreshToken);
    await logActivity(req, "login", "user", String(result.user.id));
    sendSuccess(res, 200, "Login successful", {
      user: result.user,
      accessToken: result.accessToken,
    });
  });

  static refresh = asyncHandler(async (req: Request, res: Response) => {
    const rawToken = getRefreshFromRequest(req);
    if (!rawToken) {
      res.status(401).json({ status: "fail", message: "Refresh token required" });
      return;
    }
    const result = await AuthService.refresh(rawToken, req.ip);
    setRefreshCookie(res, result.refreshToken);
    sendSuccess(res, 200, "Token refreshed", {
      user: result.user,
      accessToken: result.accessToken,
    });
  });

  static logout = asyncHandler(async (req: Request, res: Response) => {
    const rawToken = getRefreshFromRequest(req);
    await AuthService.logout(rawToken);
    clearRefreshCookie(res);
    sendSuccess(res, 200, "Logged out successfully");
  });

  static logoutAll = asyncHandler(async (req: Request, res: Response) => {
    await AuthService.logoutAll(req.user!.id);
    clearRefreshCookie(res);
    sendSuccess(res, 200, "Logged out from all devices");
  });

  static me = asyncHandler(async (req: Request, res: Response) => {
    const user = await AuthService.getMe(req.user!.id);
    sendSuccess(res, 200, "Profile retrieved", { user });
  });

  static verifyEmail = asyncHandler(async (req: Request, res: Response) => {
    const user = await AuthService.verifyEmail(req.body.token);
    sendSuccess(res, 200, "Email verified successfully", { user });
  });

  static resendVerification = asyncHandler(async (req: Request, res: Response) => {
    await AuthService.resendVerification(req.body.email);
    sendSuccess(res, 200, "Verification email sent");
  });

  static forgotPassword = asyncHandler(async (req: Request, res: Response) => {
    await AuthService.forgotPassword(req.body.email);
    sendSuccess(res, 200, "If the email exists, a reset link has been sent");
  });

  static resetPassword = asyncHandler(async (req: Request, res: Response) => {
    await AuthService.resetPassword(req.body.token, req.body.password);
    sendSuccess(res, 200, "Password reset successful");
  });
}
