import { useEffect, useState } from "react";
import Navbar from "../components/NavBar";
import { fetchAllUsers } from "../api/users.api";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const res = await fetchAllUsers();
        setUsers(res.data);
      } catch {
        alert("Failed to fetch users");
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  return (
    <>
      <Navbar />

      <div className="p-8">
        <h2 className="text-2xl font-bold mb-4">All Users</h2>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <table className="border w-full max-w-xl">
            <thead className="bg-gray-100">
              <tr>
                <th className="border p-2">Username</th>
                <th className="border p-2">Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={i}>
                  <td className="border p-2">{u.username}</td>
                  <td className="border p-2">{u.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
