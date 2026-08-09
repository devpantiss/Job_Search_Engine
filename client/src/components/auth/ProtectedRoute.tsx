import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { UserRole } from "../../types/auth.types";
import Spinner from "../ui/Spinner";

interface ProtectedRouteProps {
  children: React.ReactElement;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="h-screen w-screen bg-background flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" />
        <span className="text-sm font-bold text-text-secondary animate-pulse uppercase tracking-widest">
          Authenticating Session...
        </span>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    // Save current location for redirection post login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect if they have a role but not authorized for this specific area
    if (user.role === "employee") {
      return <Navigate to="/employee/dashboard" replace />;
    } else if (user.role === "employer") {
      return <Navigate to="/employer/dashboard" replace />;
    } else if (user.role === "admin") {
      return <Navigate to="/admin/dashboard" replace />;
    }
    return <Navigate to="/login" replace />;
  }

  return children;
};
export default ProtectedRoute;
