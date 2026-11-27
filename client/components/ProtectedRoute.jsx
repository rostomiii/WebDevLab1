import { Navigate } from "react-router-dom";
import { useAuth } from "../src/context/Authcontext.jsx";
export default function ProtectedRoute({ admin = false, children }) {
  const { checking, isAuthenticated, isAdmin } = useAuth();
  if (checking) return <p className="record-notice">Checking session...</p>;
  if (!isAuthenticated) return <Navigate to="/signin" replace />;
  if (admin && !isAdmin) return <Navigate to="/account" replace />;
  return children;
}
