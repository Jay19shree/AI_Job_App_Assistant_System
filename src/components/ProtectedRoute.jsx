// src/components/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";

// Decode JWT payload without a library
const getTokenPayload = () => {
  try {
    const token = localStorage.getItem("token");
    if (!token) return null;
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload;
  } catch {
    return null;
  }
};

export const getUserRole = () => getTokenPayload()?.role || "user";

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/login" replace />;

  if (adminOnly && getUserRole() !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
