// src/pages/Match.jsx
import { useState, useEffect } from "react";
import { Target, AlertCircle } from "lucide-react";
import apiClient from "../api/client";

const ScoreBar = ({ score }) => {
  const color =
    score >= 70 ? "bg-emerald-500" :
    score >= 40 ? "bg-yellow-400" : "bg-red-400";

  return (
    <div className="mt-6">
      <div className="flex justify-between text-sm font-medium text-gray-700 mb-1">
        <span>Match Score</span>
        <span>{score}%</span>
      </div>
      <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${score}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-gray-500">
        {score >= 70
          ? "Great match! Your resume aligns well with this job."
          : score >= 40
          ? "Moderate match. Consider adding relevant keywords."
          : "Low match. Try tailoring your resume to the job description."}
      </p>
    </div>
  );
};

const Match = () => {
  const [resume, setResume]   = useState("");
  const [job, setJob]         = useState("");
  const [score, setScore]     = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  // Pre-fill resume text if available from the Upload page
  useEffect(() => {
    const saved = sessionStorage.getItem("resumeText");
    if (saved) setResume(saved);
  }, []);

  const handleMatch = async () => {
    if (!resume.trim() || !job.trim()) {
      setError("Both fields are required.");
      return;
    }
    setLoading(true);
    setError("");
    setScore(null);
    try {
      const res = await apiClient.post("/match", { resume, job });
      setScore(res.data.match_percentage);
    } catch (err) {
      setError(err.response?.data?.detail || "Matching failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Resume Match Score</h1>

      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Resume Text
          </label>
          <textarea
            rows={10}
            className="w-full border border-gray-200 rounded-lg p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-300"
            placeholder="Paste your resume here…"
            value={resume}
            onChange={(e) => setResume(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Job Description
          </label>
          <textarea
            rows={10}
            className="w-full border border-gray-200 rounded-lg p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-300"
            placeholder="Paste the job description here…"
            value={job}
            onChange={(e) => setJob(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 rounded-lg text-sm mb-3">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      <button
        onClick={handleMatch}
        disabled={loading}
        className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        <Target size={16} />
        {loading ? "Calculating…" : "Calculate Match"}
      </button>

      {score !== null && <ScoreBar score={score} />}
    </div>
  );
};

export default Match;
