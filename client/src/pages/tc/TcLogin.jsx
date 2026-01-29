import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";
import PageLayout from "../../components/layout/PageLayout";

export default function TcLogin() {
    const [employeeCode, setEmployeeCode] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");

        try {
            const res = await api.post("/ticket-collectors/login", {
                employeeCode,
                password,
            });

            // Store token (compatible with global api interceptor)
            localStorage.setItem("token", res.data.token);
            localStorage.setItem("tcUser", JSON.stringify(res.data.tc));

            // Redirect to TC dashboard
            navigate("/tc/dashboard");
        } catch (err) {
            setError(err.response?.data?.error || "Invalid credentials");
        }
    };

    return (
        <PageLayout title="TC Login">
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="w-full max-w-md p-8 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 shadow-xl">
                    <h2 className="text-2xl font-bold text-white mb-6 text-center">
                        Ticket Collector Access
                    </h2>

                    {error && (
                        <div className="mb-4 p-3 bg-red-500/20 text-red-100 rounded-lg text-sm text-center">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Employee Code
                            </label>
                            <input
                                type="text"
                                value={employeeCode}
                                onChange={(e) => setEmployeeCode(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                placeholder="Enter your ID"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Password
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:opacity-90 transition-opacity"
                        >
                            Login
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <a href="/" className="text-slate-500 hover:text-white text-sm transition-colors">
                            ← Back to Home
                        </a>
                    </div>
                </div>
            </div>
        </PageLayout>
    );
}
