import { Request, Response } from "express";
import { UserService } from "./user.service";
import { asyncHandler } from "../../utils/asyncHandler";
import { sendSuccess } from "../../utils/response";

export class UserController {
  static getProfile = asyncHandler(async (req: Request, res: Response) => {
    const user = await UserService.getProfile(req.user!.id);
    sendSuccess(res, 200, "Profile retrieved", { user });
  });

  static updateProfile = asyncHandler(async (req: Request, res: Response) => {
    const user = await UserService.updateProfile(req.user!.id, req.body);
    sendSuccess(res, 200, "Profile updated", { user });
  });

  static changePassword = asyncHandler(async (req: Request, res: Response) => {
    await UserService.changePassword(
      req.user!.id,
      req.body.currentPassword,
      req.body.newPassword
    );
    sendSuccess(res, 200, "Password changed successfully");
  });
}
