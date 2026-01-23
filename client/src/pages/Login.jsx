import { loginUser } from "../api/auth.api";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      setLoading(true);

      console.log("LOGIN PAYLOAD FROM FRONTEND", {
        identifier,
        password,
      });

      const res = await loginUser({ identifier, password });

      console.log("LOGIN RESPONSE", res);

      localStorage.setItem("token", res.data.token);
      alert("Login success");
      navigate("/");
    } catch (err) {
      console.log("LOGIN ERROR", err);
      alert("Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-2xl font-bold text-center text-green-600 mb-6">
        Login
      </h2>

      <div className="space-y-4">
        <input
          type="text"
          placeholder="Email or Phone"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          className="w-full px-4 py-2 border rounded-lg focus:outline-none placeholder-gray-400 text-black focus:ring-2 focus:ring-green-400"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-4 py-2 border rounded-lg focus:outline-none placeholder-gray-400 text-black focus:ring-2 focus:ring-green-400"
        />

        <button
          onClick={handleLogin}
          disabled={loading}
          className={`w-full py-2 rounded-lg font-semibold text-white transition
            ${loading
              ? "bg-green-300 cursor-not-allowed"
              : "bg-green-600 hover:bg-green-700"
            }`}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </div>
    </div>
  );
}
