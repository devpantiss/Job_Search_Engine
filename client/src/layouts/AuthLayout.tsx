import React from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

interface AuthLayoutProps {
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  const { isAuthenticated, user } = useAuth();

  // If already logged in, redirect away from register/login pages
  if (isAuthenticated && user) {
    if (user.role === "employee") return <Navigate to="/employee/dashboard" replace />;
    if (user.role === "employer") return <Navigate to="/employer/dashboard" replace />;
    if (user.role === "admin") return <Navigate to="/admin/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-background text-text-primary flex flex-col justify-between overflow-x-hidden relative">
      {/* Top Banner decoration */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-accent to-success" />

      {/* Header */}
      <header className="px-6 py-5 border-b border-border bg-surface flex items-center justify-between">
        <Link to="/login" className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-primary grid place-items-center">
            <span className="text-sm font-black text-text-primary">I</span>
          </div>
          <span className="text-base font-black tracking-wider text-text-primary">IndustriaLink</span>
        </Link>
        <Link to="/login" className="text-xs font-bold text-primary hover:underline uppercase tracking-wide">
          Back to Login
        </Link>
      </header>

      {/* Main content */}
      <main className="flex-1 flex items-center justify-center p-4 md:p-8">
        <div className="w-full">{children}</div>
      </main>

      {/* Simple Footer */}
      <footer className="border-t border-border py-4 text-center text-xs text-text-muted bg-surface/50">
        <span>© {new Date().getFullYear()} IndustriaLink Platform Inc. All rights reserved.</span>
      </footer>
    </div>
  );
};
export default AuthLayout;
