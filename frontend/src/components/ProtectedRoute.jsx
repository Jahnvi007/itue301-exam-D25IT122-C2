import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Wraps a page. Shows it only if the user is allowed to see it.
// allowedRole is optional: pass "doctor" to restrict a route to doctors.
function ProtectedRoute({ children, allowedRole }) {
  const { token, role } = useAuth();

  // No token means not logged in, so send them to the login page
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // Logged in, but the wrong role for this route
  if (allowedRole && role !== allowedRole) {
    return <Navigate to="/my-appointments" replace />;
  }

  return children;
}

export default ProtectedRoute;