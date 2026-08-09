import React, { createContext, useState, useEffect, useCallback, useMemo } from "react";
import { AuthUser, AuthContextType, UserRole } from "../types/auth.types";
import api, { setAuthToken } from "../services/api";
import { useNotifications } from "./NotificationContext";

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { showSuccess, showError } = useNotifications();

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      // Ignore network errors on logout
    } finally {
      setUser(null);
      setAccessToken(null);
      setAuthToken(null);
      setIsLoading(false);
    }
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const response = await api.post("/auth/refresh");
      const { accessToken: newToken, user: authUser } = response.data;
      setAccessToken(newToken);
      setAuthToken(newToken);
      setUser(authUser);
    } catch (error) {
      // No active session is normal on mount
      setUser(null);
      setAccessToken(null);
      setAuthToken(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();

    // Listen for axios interceptor events
    const handleExpired = () => {
      logout();
      showError("Session expired. Please log in again.");
    };

    window.addEventListener("auth-session-expired", handleExpired);
    return () => {
      window.removeEventListener("auth-session-expired", handleExpired);
    };
  }, [refreshSession, logout, showError]);

  const login = useCallback(
    async (email: string, password: string, role: UserRole) => {
      setIsLoading(true);
      try {
        const response = await api.post("/auth/login", { email, password, role });
        const { accessToken: newToken, user: authUser } = response.data;
        setAccessToken(newToken);
        setAuthToken(newToken);
        setUser(authUser);
        showSuccess(`Welcome back, ${authUser.name}!`);
      } catch (error: any) {
        const msg = error.response?.data?.message || "Invalid email or password";
        showError(msg);
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [showSuccess, showError]
  );

  const value = useMemo(
    () => ({
      user,
      accessToken,
      isAuthenticated: !!user,
      isLoading,
      login,
      logout,
    }),
    [user, accessToken, isLoading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
export default AuthContext;
