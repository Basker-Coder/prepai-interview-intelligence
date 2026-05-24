import { User } from "../../models/User";
import { AppError } from "../../utils/AppError";

export class UserService {
  static async getProfile(userId: string) {
    const user = await User.findById(userId)
      .populate("targetCompanies", "name slug logo")
      .select("-password");
    if (!user) throw new AppError("User not found", 404);
    return user;
  }

  static async updateProfile(userId: string, data: Record<string, unknown>) {
    const user = await User.findByIdAndUpdate(userId, data, {
      new: true,
      runValidators: true,
    }).select("-password");
    if (!user) throw new AppError("User not found", 404);
    return user;
  }

  static async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ) {
    const user = await User.findById(userId).select("+password");
    if (!user) throw new AppError("User not found", 404);
    if (!(await user.comparePassword(currentPassword))) {
      throw new AppError("Current password is incorrect", 401);
    }
    user.password = newPassword;
    await user.save();
  }
}
