import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
export default function ProtectedRoute({ roles }) {
  const { token, user } = useAuth();
  const location = useLocation();
  if (!token || !user)
    return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role))
    return <Navigate to="/books" replace />;
  return <Outlet />;
}
