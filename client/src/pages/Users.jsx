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
        // optional error handling
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  return (
    <PageLayout title="All Users">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/10 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-slate-400 animate-pulse">
              Loading users...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-white/5 border-b border-white/10">
                  <tr>
                    <th className="p-6 text-sm font-semibold text-brand-200 uppercase">Name</th>
                    <th className="p-6 text-sm font-semibold text-brand-200 uppercase">Email</th>
                    <th className="p-6 text-sm font-semibold text-brand-200 uppercase">Phone</th>
                    <th className="p-6 text-sm font-semibold text-brand-200 uppercase">Joined</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {users.map((u) => (
                    <tr key={u.user_id} className="hover:bg-white/5 transition-colors">
                      <td className="p-6 text-white font-medium">{u.name}</td>
                      <td className="p-6 text-slate-300">{u.email}</td>
                      <td className="p-6 text-slate-300">{u.phone}</td>
                      <td className="p-6 text-slate-400">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}

                  {users.length === 0 && (
                    <tr>
                      <td colSpan="4" className="p-12 text-center text-slate-400">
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
