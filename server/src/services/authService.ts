import jwt from "jsonwebtoken";
import { Response } from "express";
import { JWT_ACCESS_SECRET, JWT_REFRESH_SECRET, JWT_ACCESS_EXPIRY, JWT_REFRESH_EXPIRY, NODE_ENV } from "../config/constants";
import { AuthUser } from "../types";

export const generateTokens = (user: AuthUser) => {
  const accessToken = jwt.sign(
    {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      sector: user.sector,
      companyId: user.companyId,
      avatarInitials: user.avatarInitials,
      isVerified: user.isVerified,
    },
    JWT_ACCESS_SECRET,
    { expiresIn: JWT_ACCESS_EXPIRY as any }
  );

  const refreshToken = jwt.sign(
    { id: user.id, role: user.role },
    JWT_REFRESH_SECRET,
    { expiresIn: JWT_REFRESH_EXPIRY as any }
  );

  return { accessToken, refreshToken };
};

export const setRefreshTokenCookie = (res: Response, token: string) => {
  res.cookie("refreshToken", token, {
    httpOnly: true,
    secure: NODE_ENV === "production",
    sameSite: "lax", // Lax allows local requests to pass cookies easily
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days matching refresh token expiry
  });
};

export const clearRefreshTokenCookie = (res: Response) => {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: NODE_ENV === "production",
    sameSite: "lax",
  });
};

export const verifyAccessToken = (token: string): AuthUser => {
  return jwt.verify(token, JWT_ACCESS_SECRET) as AuthUser;
};

export const verifyRefreshToken = (token: string): { id: string; role: string } => {
  return jwt.verify(token, JWT_REFRESH_SECRET) as { id: string; role: string };
};
