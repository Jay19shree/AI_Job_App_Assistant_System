// src/pages/Admin.jsx
import { useEffect, useState } from "react";
import { Trash2, Pencil, ShieldCheck, ShieldOff, Loader2, AlertCircle, Users, Briefcase } from "lucide-react";
import apiClient from "../api/client";

const STATUS_OPTIONS = ["applied", "interview", "offer", "rejected"];

const STATUS_STYLES = {
  applied:   "bg-blue-100 text-blue-700",
  interview: "bg-yellow-100 text-yellow-700",
  offer:     "bg-emerald-100 text-emerald-700",
  rejected:  "bg-red-100 text-red-700",
};

const Admin = () => {
  const [tab, setTab]       = useState("users");
  const [users, setUsers]   = useState([]);
  const [jobs, setJobs]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState("");
  const [editJobId, setEditJobId]     = useState(null);
  const [editStatus, setEditStatus]   = useState("");

  const fetchUsers = async () => {
    try {
      const res = await apiClient.get("/admin/users");
      setUsers(res.data);
    } catch {
      setError("Failed to load users.");
    }
  };

  const fetchJobs = async () => {
    try {
      const res = await apiClient.get("/admin/jobs");
      setJobs(res.data);
    } catch {
      setError("Failed to load jobs.");
    }
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchUsers(), fetchJobs()]).finally(() => setLoading(false));
  }, []);

  const deleteUser = async (email) => {
    if (!window.confirm(`Delete user ${email} and ALL their jobs?`)) return;
    try {
      await apiClient.delete(`/admin/users/${email}`);
      fetchUsers();
      fetchJobs();
    } catch {
      setError("Failed to delete user.");
    }
  };

  const toggleRole = async (email, currentRole) => {
    const newRole = currentRole === "admin" ? "user" : "admin";
    if (!window.confirm(`Change ${email} to ${newRole}?`)) return;
    try {
      await apiClient.patch(`/admin/users/${email}/role?role=${newRole}`);
      fetchUsers();
    } catch {
      setError("Failed to update role.");
    }
  };

  const deleteJob = async (id) => {
    if (!window.confirm("Delete this job?")) return;
    try {
      await apiClient.delete(`/admin/jobs/${id}`);
      fetchJobs();
    } catch {
      setError("Failed to delete job.");
    }
  };

  const updateJobStatus = async (id) => {
    try {
      await apiClient.put(`/admin/jobs/${id}`, { status: editStatus });
      setEditJobId(null);
      fetchJobs();
    } catch {
      setError("Failed to update job.");
    }
  };

  return (
    <div className="max-w-5xl">
      <div className="flex items-center gap-3 mb-6">
        <ShieldCheck size={24} className="text-blue-600" />
        <h1 className="text-2xl font-bold text-gray-800">Admin Panel</h1>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 rounded-lg text-sm mb-4">
          <AlertCircle size={15} /> {error}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-4">
          <div className="p-3 bg-blue-50 rounded-lg"><Users size={20} className="text-blue-600" /></div>
          <div>
            <p className="text-xs text-gray-500">Total Users</p>
            <p className="text-2xl font-bold text-gray-800">{users.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-4">
          <div className="p-3 bg-emerald-50 rounded-lg"><Briefcase size={20} className="text-emerald-600" /></div>
          <div>
            <p className="text-xs text-gray-500">Total Jobs</p>
            <p className="text-2xl font-bold text-gray-800">{jobs.length}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setTab("users")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === "users" ? "bg-blue-600 text-white" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"}`}
        >
          Users ({users.length})
        </button>
        <button
          onClick={() => setTab("jobs")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === "jobs" ? "bg-blue-600 text-white" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"}`}
        >
          All Jobs ({jobs.length})
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-gray-400">
          <Loader2 size={20} className="animate-spin mr-2" /> Loading…
        </div>
      ) : tab === "users" ? (
        /* ── USERS TABLE ── */
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Email</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Role</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Jobs</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map((user) => (
                <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-800">{user.email}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${user.role === "admin" ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-600"}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {jobs.filter((j) => j.user_email === user.email).length} jobs
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleRole(user.email, user.role)}
                        title={user.role === "admin" ? "Demote to user" : "Promote to admin"}
                        className="p-1.5 text-gray-400 hover:text-purple-600 rounded-lg hover:bg-purple-50 transition-colors"
                      >
                        {user.role === "admin" ? <ShieldOff size={15} /> : <ShieldCheck size={15} />}
                      </button>
                      <button
                        onClick={() => deleteUser(user.email)}
                        title="Delete user"
                        className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && (
            <p className="text-center text-sm text-gray-400 py-8">No users found.</p>
          )}
        </div>
      ) : (
        /* ── JOBS TABLE ── */
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">User</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Company</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Role</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {jobs.map((job) => (
                <tr key={job._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-gray-500 text-xs">{job.user_email}</td>
                  <td className="px-4 py-3 font-medium text-gray-800">{job.company}</td>
                  <td className="px-4 py-3 text-gray-600">{job.role}</td>
                  <td className="px-4 py-3">
                    {editJobId === job._id ? (
                      <div className="flex items-center gap-2">
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value)}
                          className="border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-300"
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        <button
                          onClick={() => updateJobStatus(job._id)}
                          className="px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditJobId(null)}
                          className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded hover:bg-gray-200"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_STYLES[job.status] || "bg-gray-100 text-gray-600"}`}>
                        {job.status}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => { setEditJobId(job._id); setEditStatus(job.status); }}
                        className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                        title="Edit status"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => deleteJob(job._id)}
                        className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                        title="Delete job"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {jobs.length === 0 && (
            <p className="text-center text-sm text-gray-400 py-8">No jobs found.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default Admin;
