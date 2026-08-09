import dotenv from "dotenv";
dotenv.config();

export const PORT = process.env.PORT || 5000;
export const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || "access_secret";
export const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "refresh_secret";
export const JWT_ACCESS_EXPIRY = process.env.JWT_ACCESS_EXPIRY || "15m";
export const JWT_REFRESH_EXPIRY = process.env.JWT_REFRESH_EXPIRY || "7d";
export const NODE_ENV = process.env.NODE_ENV || "development";
// Accept both :5173 (default Vite) and :5174 (incremented when port is taken)
export const CORS_ORIGINS = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean)
  .concat(["http://localhost:5173", "http://localhost:5174"]);
export const CORS_ORIGIN = CORS_ORIGINS; // backward-compat alias
export const INVITE_CODE = process.env.ADMIN_INVITE_CODE || "ADMIN-INVITE-2024";

