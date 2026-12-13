import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, requireAuth = false, adminOnly = false }) => {
  const { user, isGuest, isAuthenticated } = useAuth();
  const location = useLocation();

  if ((requireAuth || adminOnly) && (isGuest || !isAuthenticated)) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (adminOnly && !user?.isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;