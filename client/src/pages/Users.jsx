import { useEffect, useState } from "react";
import { fetchAllUsers } from "../api/users.api";
import PageLayout from "../components/layout/PageLayout";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const res = await fetchAllUsers();
        setUsers(res.data);
      } catch {
        // alert("Failed to fetch users");
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  return (
    <PageLayout title="All Users">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/10 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-slate-400 animate-pulse">Loading users...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-white/5 border-b border-white/10">
                  <tr>
                    <th className="p-6 text-sm font-semibold text-brand-200 uppercase tracking-wider">Username</th>
                    <th className="p-6 text-sm font-semibold text-brand-200 uppercase tracking-wider">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {users.map((u, i) => (
                    <tr key={i} className="hover:bg-white/5 transition-colors">
                      <td className="p-6 text-white font-medium">{u.username}</td>
                      <td className="p-6">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${u.role === 'admin'
                            ? 'bg-purple-500/10 text-purple-300 border-purple-500/20'
                            : 'bg-brand-500/10 text-brand-300 border-brand-500/20'
                          }`}>
                          {u.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr>
                      <td colSpan="2" className="p-12 text-center text-slate-400">
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  );
}
