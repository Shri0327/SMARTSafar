import { Navigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

export default function ProtectedTcRoute({ children }) {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/tc/login" replace />;
  }

  try {
    jwtDecode(token); // just validate token
  } catch {
    localStorage.removeItem("token");
    return <Navigate to="/tc/login" replace />;
  }

  return children;
}
