import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { UserRole } from "../constants/roles";
import { RefreshToken } from "../models/RefreshToken";
import { hashToken, generateSecureToken } from "../utils/crypto";

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export const signAccessToken = (payload: {
  userId: string;
  email: string;
  role: UserRole;
}): string =>
  jwt.sign(
    { sub: payload.userId, email: payload.email, role: payload.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions["expiresIn"] }
  );

export const createRefreshToken = async (
  userId: string,
  ip?: string
): Promise<string> => {
  const rawToken = generateSecureToken(48);
  const tokenHash = hashToken(rawToken);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await RefreshToken.create({
    userId,
    tokenHash,
    expiresAt,
    createdByIp: ip,
  });

  return rawToken;
};

export const rotateRefreshToken = async (
  rawToken: string,
  ip?: string
): Promise<{ userId: string; newRefreshToken: string } | null> => {
  const tokenHash = hashToken(rawToken);
  const stored = await RefreshToken.findOne({ tokenHash, revokedAt: null });

  if (!stored || stored.expiresAt < new Date()) {
    if (stored) {
      await RefreshToken.updateMany(
        { userId: stored.userId },
        { revokedAt: new Date() }
      );
    }
    return null;
  }

  stored.revokedAt = new Date();
  await stored.save();

  const newRefreshToken = await createRefreshToken(stored.userId.toString(), ip);
  stored.replacedByToken = hashToken(newRefreshToken);
  await stored.save();

  return { userId: stored.userId.toString(), newRefreshToken };
};

export const revokeRefreshToken = async (rawToken: string): Promise<void> => {
  const tokenHash = hashToken(rawToken);
  await RefreshToken.findOneAndUpdate(
    { tokenHash },
    { revokedAt: new Date() }
  );
};

export const revokeAllUserTokens = async (userId: string): Promise<void> => {
  await RefreshToken.updateMany(
    { userId, revokedAt: null },
    { revokedAt: new Date() }
  );
};

export const issueTokenPair = async (
  userId: string,
  email: string,
  role: UserRole,
  ip?: string
): Promise<TokenPair> => {
  const accessToken = signAccessToken({ userId, email, role });
  const refreshToken = await createRefreshToken(userId, ip);
  return { accessToken, refreshToken };
};
