import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, AlertCircle, Loader2, StickyNote } from "lucide-react";
import apiClient from "../api/client";

const STATUS_OPTIONS = ["applied", "interview", "offer", "rejected"];

const STATUS_STYLES = {
  applied:   "bg-blue-100 text-blue-700",
  interview: "bg-yellow-100 text-yellow-700",
  offer:     "bg-emerald-100 text-emerald-700",
  rejected:  "bg-red-100 text-red-700",
};

const EMPTY_FORM = { company: "", role: "", status: "applied", notes: "" };

function Tracker() {
  const [jobs, setJobs]         = useState([]);
  const [form, setForm]         = useState(EMPTY_FORM);
  const [editingId, setEditing] = useState(null);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [error, setError]       = useState("");
  const [expandedId, setExpanded] = useState(null); // for showing notes

  const fetchJobs = async () => {
    try {
      const res = await apiClient.get("/jobs");
      setJobs(res.data);
    } catch {
      setError("Failed to load jobs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchJobs(); }, []);

  const handleSubmit = async () => {
    if (!form.company.trim() || !form.role.trim()) {
      setError("Company and role are required.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      if (editingId) {
        await apiClient.put("/jobs/" + editingId, {
          status: form.status,
          notes: form.notes,
        });
      } else {
        await apiClient.post("/jobs", form);
      }
      setForm(EMPTY_FORM);
      setEditing(null);
      fetchJobs();
    } catch (err) {
      setError(err.response?.data?.detail || "Operation failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (job) => {
    setEditing(job._id);
    setForm({
      company: job.company,
      role: job.role,
      status: job.status,
      notes: job.notes || "",
    });
    setError("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this job application?")) return;
    try {
      await apiClient.delete("/jobs/" + id);
      fetchJobs();
    } catch {
      setError("Failed to delete job.");
    }
  };

  const cancelEdit = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError("");
  };

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Job Tracker</h1>

      {/* Form */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">
          {editingId ? "Edit Application" : "Add New Application"}
        </h2>

        <div className="grid sm:grid-cols-3 gap-3 mb-3">
          <input
            type="text"
            placeholder="Company"
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:bg-gray-50"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            disabled={!!editingId}
          />
          <input
            type="text"
            placeholder="Role"
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:bg-gray-50"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            disabled={!!editingId}
          />
          <select
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Notes field */}
        <textarea
          rows={2}
          placeholder="Notes (optional) — e.g. interview date, contact person, follow-up reminders..."
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-300 mb-3"
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
        />

        {error && (
          <div className="flex items-center gap-2 p-2 bg-red-50 text-red-600 rounded-lg text-xs mb-3">
            <AlertCircle size={14} /> {error}
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
            {editingId ? "Update" : "Add Job"}
          </button>
          {editingId && (
            <button
              onClick={cancelEdit}
              className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* Job List */}
      {loading ? (
        <div className="flex items-center justify-center py-12 text-gray-400">
          <Loader2 size={20} className="animate-spin mr-2" /> Loading...
        </div>
      ) : jobs.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-12">
          No job applications yet. Add one above!
        </p>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <div key={job._id} className="bg-white rounded-xl border border-gray-100 shadow-sm">
              {/* Main row */}
              <div className="px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-800">{job.company}</p>
                  <p className="text-xs text-gray-500">{job.role}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={
                    "px-2.5 py-1 rounded-full text-xs font-medium " +
                    (STATUS_STYLES[job.status] || "bg-gray-100 text-gray-600")
                  }>
                    {job.status}
                  </span>

                  {/* Notes toggle */}
                  {job.notes && (
                    <button
                      onClick={() => setExpanded(expandedId === job._id ? null : job._id)}
                      title="View notes"
                      className="p-1.5 text-gray-400 hover:text-yellow-500 rounded-lg hover:bg-yellow-50 transition-colors"
                    >
                      <StickyNote size={14} />
                    </button>
                  )}

                  <button
                    onClick={() => handleEdit(job)}
                    className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                    title="Edit"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(job._id)}
                    className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Notes panel */}
              {expandedId === job._id && job.notes && (
                <div className="px-5 pb-4 border-t border-gray-50">
                  <div className="mt-3 p-3 bg-yellow-50 border border-yellow-100 rounded-lg">
                    <p className="text-xs font-semibold text-yellow-700 mb-1 flex items-center gap-1">
                      <StickyNote size={12} /> Notes
                    </p>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">{job.notes}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Tracker;
