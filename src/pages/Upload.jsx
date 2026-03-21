// src/pages/Upload.jsx
import { useState } from "react";
import { UploadCloud, CheckCircle, AlertCircle } from "lucide-react";
import apiClient from "../api/client";

const Upload = () => {
  const [skills, setSkills] = useState([]);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);
    setError("");
    setSuccess(false);
    setSkills([]);
    setPreview("");

    try {
      const res = await apiClient.post("/upload-resume", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSkills(res.data.skills);
      setPreview(res.data.preview);
      setSuccess(true);
      // Persist to sessionStorage so Match and CoverLetter pages can read it
      sessionStorage.setItem("resumeText", res.data.full_text);
      sessionStorage.setItem("resumeSkills", JSON.stringify(res.data.skills));
    } catch (err) {
      setError(err.response?.data?.detail || "Upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Upload Resume</h1>

      {/* Drop zone */}
      <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-blue-300 rounded-xl bg-blue-50 hover:bg-blue-100 cursor-pointer transition-colors">
        <UploadCloud size={36} className="text-blue-400 mb-2" />
        <p className="text-sm text-blue-600 font-medium">
          {loading ? "Processing…" : "Click to upload PDF or TXT"}
        </p>
        <p className="text-xs text-gray-400 mt-1">Max file size: 10 MB</p>
        <input
          type="file"
          accept=".pdf,.txt"
          className="hidden"
          onChange={handleUpload}
          disabled={loading}
        />
      </label>

      {/* Feedback */}
      {error && (
        <div className="mt-4 flex items-center gap-2 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {success && (
        <div className="mt-4 flex items-center gap-2 p-3 bg-emerald-50 text-emerald-600 rounded-lg text-sm">
          <CheckCircle size={16} /> Resume uploaded and processed successfully!
        </div>
      )}

      {/* Extracted skills */}
      {skills.length > 0 && (
        <div className="mt-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-2">
            Extracted Skills ({skills.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <span
                key={skill}
                className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Text preview */}
      {preview && (
        <div className="mt-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-2">Preview</h2>
          <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-600 whitespace-pre-wrap leading-relaxed">
            {preview}…
          </div>
        </div>
      )}
    </div>
  );
};

export default Upload;
