// src/pages/Dashboard.jsx
import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import apiClient from "../api/client";

const STATUS_COLORS = {
  applied:   "#3B82F6",
  interview: "#F59E0B",
  offer:     "#10B981",
  rejected:  "#EF4444",
};

const StatCard = ({ label, value, color }) => (
  <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
    <p className="text-sm text-gray-500 mb-1">{label}</p>
    <p className={`text-3xl font-bold ${color}`}>{value}</p>
  </div>
);

const Dashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiClient
      .get("/jobs")
      .then((res) => setJobs(res.data))
      .catch(() => setError("Failed to load job data."))
      .finally(() => setLoading(false));
  }, []);

  const counts = jobs.reduce(
    (acc, job) => {
      const s = job.status?.toLowerCase();
      if (acc[s] !== undefined) acc[s]++;
      return acc;
    },
    { applied: 0, interview: 0, offer: 0, rejected: 0 }
  );

  const chartData = Object.entries(counts).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
    fill: STATUS_COLORS[name],
  }));

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>

      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Applied"   value={counts.applied}   color="text-blue-600" />
        <StatCard label="Interviews" value={counts.interview} color="text-yellow-500" />
        <StatCard label="Offers"    value={counts.offer}     color="text-emerald-600" />
        <StatCard label="Rejected"  value={counts.rejected}  color="text-red-500" />
      </div>

      {/* Chart */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h2 className="text-base font-semibold text-gray-700 mb-4">
          Application Status Overview
        </h2>
        {loading ? (
          <p className="text-sm text-gray-400">Loading chart…</p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} barSize={48}>
              <XAxis dataKey="name" tick={{ fontSize: 13 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 13 }} />
              <Tooltip />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={index} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
