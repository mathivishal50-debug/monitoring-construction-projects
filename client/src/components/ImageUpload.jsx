import React, { useState } from "react";
import { UploadCloud } from "lucide-react";
import api from "../lib/api.js";

export default function ImageUpload({ projectId, onUploaded }) {
  const [file, setFile] = useState(null);
  const [source, setSource] = useState("MOBILE");
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("project_id", projectId);
      formData.append("source", source);

      const res = await api.post("/images/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Trigger AI analysis right after upload
      await api.post("/progress/analyze", { current_image_id: res.data.image_id });

      setFile(null);
      onUploaded?.();
    } finally {
      setUploading(false);
    }
  };

  return (
    <form onSubmit={handleUpload} className="glass-card p-5 flex flex-wrap items-center gap-3">
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setFile(e.target.files[0])}
        className="text-sm text-concrete-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-steel-500/20 file:text-steel-400 file:text-xs"
      />
      <select
        value={source}
        onChange={(e) => setSource(e.target.value)}
        className="bg-blueprint-800/70 border border-blueprint-line/50 rounded-lg px-3 py-2 text-sm"
      >
        <option value="MOBILE">Mobile</option>
        <option value="DRONE">Drone</option>
        <option value="CCTV">CCTV</option>
      </select>
      <button
        type="submit"
        disabled={!file || uploading}
        className="flex items-center gap-2 bg-safety-500 hover:bg-safety-400 disabled:opacity-50 text-blueprint-950 font-medium rounded-lg px-4 py-2 text-sm transition-colors"
      >
        <UploadCloud size={16} />
        {uploading ? "Analyzing…" : "Upload & analyze"}
      </button>
    </form>
  );
}
