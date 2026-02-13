import { Navigate } from "react-router-dom";

export default function ProtectedTcRoute({ children }) {

  const token = localStorage.getItem("tcToken");

  if (!token) {
    return <Navigate to="/tc/login" replace />;
  }

  return children;
}
