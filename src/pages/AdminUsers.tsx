import { useEffect, useState } from "react";
import {
  createAdminUser,
  deleteAdminUser,
  fetchAdminUsers,
  type AdminUser,
  updateAdminUser,
} from "../api/adminUsers";
import axios from "axios";

type Role = "USER" | "POLICE" | "ADMIN";

export default function AdminUsers() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("USER");
  const [creating, setCreating] = useState(false);

  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [updateRole, setUpdateRole] = useState<Role>("USER");
  const [updatePassword, setUpdatePassword] = useState("");
  const [updateActive, setUpdateActive] = useState(true);
  const [savingUpdate, setSavingUpdate] = useState(false);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await fetchAdminUsers();
      setUsers(data);
    } catch (error) {
      console.error("Failed to load users", error);
      alert("Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      alert("Email and password are required.");
      return;
    }

    try {
      setCreating(true);
      await createAdminUser({ email, password, role });
      setEmail("");
      setPassword("");
      setRole("USER");
      await loadUsers();
    } catch (error) {
      console.error("Failed to create user", error);
      if (axios.isAxiosError(error)) {
        alert(error.response?.data || "Failed to create user.");
      } else {
        alert("Failed to create user.");
      }
    } finally {
      setCreating(false);
    }
  };

  const openUpdate = (user: AdminUser) => {
    setUpdatingId(user.id);
    setUpdateRole(user.role);
    setUpdatePassword("");
    setUpdateActive(user.active);
  };

  const handleUpdate = async (userId: number) => {
    try {
      setSavingUpdate(true);
      await updateAdminUser(userId, {
        role: updateRole,
        password: updatePassword || undefined,
        active: updateActive,
      });
      setUpdatingId(null);
      await loadUsers();
    } catch (error) {
      console.error("Failed to update user", error);
      if (axios.isAxiosError(error)) {
        alert(error.response?.data || "Failed to update user.");
      } else {
        alert("Failed to update user.");
      }
    } finally {
      setSavingUpdate(false);
    }
  };

  const handleDelete = async (userId: number) => {
    if (!window.confirm("Delete this user?")) {
      return;
    }

    try {
      setDeletingId(userId);
      await deleteAdminUser(userId);
      await loadUsers();
    } catch (error) {
      console.error("Failed to delete user", error);
      if (axios.isAxiosError(error)) {
        alert(error.response?.data || "Failed to delete user.");
      } else {
        alert("Failed to delete user.");
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-card p-6">
        <h1 className="text-3xl font-bold text-foreground">Admin User Management</h1>
        <p className="text-muted-foreground mt-2">
          Create and manage USER, POLICE, and ADMIN accounts.
        </p>
      </div>

      <div className="glass-card p-6">
        <h2 className="text-xl font-semibold mb-4">Create User</h2>
        <form className="grid grid-cols-1 md:grid-cols-4 gap-3" onSubmit={handleCreate}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="px-4 py-2 rounded-lg bg-secondary border border-border text-foreground"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="px-4 py-2 rounded-lg bg-secondary border border-border text-foreground"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            className="px-4 py-2 rounded-lg bg-secondary border border-border text-foreground"
          >
            <option value="USER">USER</option>
            <option value="POLICE">POLICE</option>
            <option value="ADMIN">ADMIN</option>
          </select>
          <button
            type="submit"
            disabled={creating}
            className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-semibold disabled:opacity-60"
          >
            {creating ? "Creating..." : "Create"}
          </button>
        </form>
      </div>

      <div className="glass-card p-6">
        <h2 className="text-xl font-semibold mb-4">Users</h2>

        {loading ? (
          <p className="text-muted-foreground">Loading users...</p>
        ) : users.length === 0 ? (
          <p className="text-muted-foreground">No users found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="text-left border-b border-border">
                  <th className="py-3 pr-3">ID</th>
                  <th className="py-3 pr-3">Email</th>
                  <th className="py-3 pr-3">Role</th>
                  <th className="py-3 pr-3">Active</th>
                  <th className="py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-border/40">
                    <td className="py-3 pr-3">{user.id}</td>
                    <td className="py-3 pr-3">{user.email}</td>
                    <td className="py-3 pr-3">{user.role}</td>
                    <td className="py-3 pr-3">
                      <span className={user.active ? "text-green-400" : "text-red-400"}>
                        {user.active ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="flex gap-2 items-center flex-wrap">
                        <button
                          type="button"
                          onClick={() => openUpdate(user)}
                          className="px-3 py-1 rounded bg-secondary text-foreground"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(user.id)}
                          disabled={deletingId === user.id}
                          className="px-3 py-1 rounded bg-red-700 text-white disabled:opacity-60"
                        >
                          {deletingId === user.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>

                      {updatingId === user.id ? (
                        <div className="mt-3 grid grid-cols-1 md:grid-cols-4 gap-2">
                          <select
                            value={updateRole}
                            onChange={(e) => setUpdateRole(e.target.value as Role)}
                            className="px-3 py-2 rounded bg-secondary border border-border text-foreground"
                          >
                            <option value="USER">USER</option>
                            <option value="POLICE">POLICE</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>

                          <input
                            type="password"
                            value={updatePassword}
                            onChange={(e) => setUpdatePassword(e.target.value)}
                            placeholder="New password (optional)"
                            className="px-3 py-2 rounded bg-secondary border border-border text-foreground"
                          />

                          <label className="px-3 py-2 rounded bg-secondary border border-border text-foreground flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={updateActive}
                              onChange={(e) => setUpdateActive(e.target.checked)}
                            />
                            Active
                          </label>

                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleUpdate(user.id)}
                              disabled={savingUpdate}
                              className="px-3 py-2 rounded bg-primary text-primary-foreground disabled:opacity-60"
                            >
                              {savingUpdate ? "Saving..." : "Save"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setUpdatingId(null)}
                              className="px-3 py-2 rounded bg-secondary text-foreground"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
