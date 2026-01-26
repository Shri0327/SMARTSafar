import { Navigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

export default function ProtectedTcRoute({ children }) {
    const token = localStorage.getItem("token");

    if (!token) {
        return <Navigate to="/tc/login" replace />;
    }

    try {
        const decoded = jwtDecode(token);
        // Strict role check
        if (decoded.role !== "tc") {
            // If user is logged in but not a TC, send to main home or login
            return <Navigate to="/" replace />;
        }
    } catch (e) {
        // Corrupt token
        localStorage.removeItem("token");
        return <Navigate to="/tc/login" replace />;
    }

    return children;
}
