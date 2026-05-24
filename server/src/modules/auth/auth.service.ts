import { User } from "../../models/User";
import { AppError } from "../../utils/AppError";
import { generateSecureToken } from "../../utils/crypto";
import {
  issueTokenPair,
  rotateRefreshToken,
  revokeRefreshToken,
  revokeAllUserTokens,
  signAccessToken,
} from "../../services/token.service";
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
} from "../../services/email.service";
import { USER_ROLES, UserRole } from "../../constants/roles";

const sanitizeUser = (user: InstanceType<typeof User>) => ({
  id: user._id.toString(),
  email: user.email,
  firstName: user.firstName,
  lastName: user.lastName,
  role: user.role,
  profileImage: user.profileImage,
  isEmailVerified: user.isEmailVerified,
  specialization: user.specialization,
  experienceLevel: user.experienceLevel,
  skills: user.skills,
  createdAt: user.createdAt,
});

export class AuthService {
  static async register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: UserRole;
    specialization?: string;
  }) {
    const existing = await User.findOne({ email: data.email });
    if (existing) throw new AppError("Email already registered", 409);

    const verificationToken = generateSecureToken(32);
    const role: UserRole =
      data.role === USER_ROLES.RECRUITER ? USER_ROLES.RECRUITER : USER_ROLES.CANDIDATE;

    const user = await User.create({
      email: data.email,
      password: data.password,
      firstName: data.firstName,
      lastName: data.lastName,
      role,
      specialization: data.specialization,
      emailVerificationToken: verificationToken,
      emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    await sendVerificationEmail(user.email, verificationToken);

    const tokens = await issueTokenPair(
      user._id.toString(),
      user.email,
      user.role
    );

    return { user: sanitizeUser(user), ...tokens };
  }

  static async login(email: string, password: string, ip?: string) {
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      throw new AppError("Invalid email or password", 401);
    }
    if (!user.isActive) throw new AppError("Account is deactivated", 403);

    user.lastLoginAt = new Date();
    await user.save();

    const tokens = await issueTokenPair(
      user._id.toString(),
      user.email,
      user.role,
      ip
    );

    return { user: sanitizeUser(user), ...tokens };
  }

  static async refresh(rawToken: string, ip?: string) {
    const result = await rotateRefreshToken(rawToken, ip);
    if (!result) throw new AppError("Invalid refresh token", 401);

    const user = await User.findById(result.userId);
    if (!user || !user.isActive) throw new AppError("User not found", 401);

    const accessToken = signAccessToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return {
      accessToken,
      refreshToken: result.newRefreshToken,
      user: sanitizeUser(user),
    };
  }

  static async logout(rawToken?: string) {
    if (rawToken) await revokeRefreshToken(rawToken);
  }

  static async logoutAll(userId: string) {
    await revokeAllUserTokens(userId);
  }

  static async verifyEmail(token: string) {
    const user = await User.findOne({
      emailVerificationToken: token,
      emailVerificationExpires: { $gt: new Date() },
    }).select("+emailVerificationToken +emailVerificationExpires");

    if (!user) throw new AppError("Invalid or expired verification token", 400);

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    return sanitizeUser(user);
  }

  static async resendVerification(email: string) {
    const user = await User.findOne({ email }).select(
      "+emailVerificationToken +emailVerificationExpires"
    );
    if (!user) throw new AppError("User not found", 404);
    if (user.isEmailVerified) throw new AppError("Email already verified", 400);

    const token = generateSecureToken(32);
    user.emailVerificationToken = token;
    user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();
    await sendVerificationEmail(email, token);
  }

  static async forgotPassword(email: string) {
    const user = await User.findOne({ email });
    if (!user) return;

    const token = generateSecureToken(32);
    user.passwordResetToken = token;
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save({ validateBeforeSave: false });
    await sendPasswordResetEmail(email, token);
  }

  static async resetPassword(token: string, password: string) {
    const user = await User.findOne({
      passwordResetToken: token,
      passwordResetExpires: { $gt: new Date() },
    }).select("+passwordResetToken +passwordResetExpires");

    if (!user) throw new AppError("Invalid or expired reset token", 400);

    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();
    await revokeAllUserTokens(user._id.toString());
  }

  static async getMe(userId: string) {
    const user = await User.findById(userId);
    if (!user) throw new AppError("User not found", 404);
    return sanitizeUser(user);
  }
}
