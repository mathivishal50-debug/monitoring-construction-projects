import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { FileDown, AlertTriangle } from "lucide-react";
import api from "../lib/api.js";
import ImageUpload from "../components/ImageUpload.jsx";
import ProgressChart from "../components/ProgressChart.jsx";
import BeforeAfterSlider from "../components/BeforeAfterSlider.jsx";

export default function ProjectDetailPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [images, setImages] = useState([]);
  const [progress, setProgress] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [generating, setGenerating] = useState(false);

  const load = useCallback(() => {
    api.get(`/projects/${id}`).then((res) => setProject(res.data));
    api.get(`/images/project/${id}`).then((res) => setImages(res.data));
    api.get(`/progress/project/${id}`).then((res) => setProgress(res.data));
    api.get(`/progress/project/${id}/analytics`).then((res) => setAnalytics(res.data));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleGenerateReport = async () => {
    setGenerating(true);
    try {
      const res = await api.post(`/reports/generate/${id}`, {
        remarks: "Auto-generated from BuildTrack dashboard.",
      });
      const download = await api.get(`/reports/${res.data.report_id}/download`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([download.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${project?.name || "report"}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } finally {
      setGenerating(false);
    }
  };

  if (!project) return <p className="text-sm text-steel-400 font-mono">Loading project…</p>;

  const latestProgress = progress[progress.length - 1];
  const firstImage = images[0];
  const lastImage = images[images.length - 1];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="font-mono text-xs text-steel-400 tracking-widest mb-1">
            PROJECT / {project.status}
          </p>
          <h1 className="font-display text-2xl font-semibold">{project.name}</h1>
        </div>
        <button
          onClick={handleGenerateReport}
          disabled={generating}
          className="flex items-center gap-2 bg-steel-500 hover:bg-steel-400 disabled:opacity-50 text-blueprint-950 font-medium rounded-lg px-4 py-2 text-sm transition-colors"
        >
          <FileDown size={16} /> {generating ? "Generating…" : "Download PDF report"}
        </button>
      </div>

      {project.status === "DELAYED" && (
        <div className="glass-card p-4 mb-6 border-red-500/30 flex items-center gap-3">
          <AlertTriangle className="text-red-400" size={18} />
          <p className="text-sm text-red-300">
            This project is behind its planned schedule. Check the milestones and consider reallocating resources.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="glass-card p-5">
          <p className="text-xs font-mono text-concrete-300 mb-2">CURRENT PROGRESS</p>
          <p className="font-display text-3xl font-semibold text-safety-400">
            {latestProgress ? `${latestProgress.progress_pct}%` : "—"}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-xs font-mono text-concrete-300 mb-2">CONSTRUCTION SPEED</p>
          <p className="font-display text-3xl font-semibold">
            {analytics ? `${analytics.construction_speed_pct_per_day}%/day` : "—"}
          </p>
        </div>
        <div className="glass-card p-5">
          <p className="text-xs font-mono text-concrete-300 mb-2">EST. COMPLETION</p>
          <p className="font-display text-xl font-semibold">
            {analytics?.estimated_completion_date || "Not enough data"}
          </p>
        </div>
      </div>

      <div className="glass-card p-6 mb-6">
        <p className="font-mono text-xs text-steel-400 tracking-widest mb-4">PROGRESS TIMELINE</p>
        <ProgressChart entries={progress} />
      </div>

      <div className="mb-6">
        <ImageUpload projectId={id} onUploaded={load} />
      </div>

      {firstImage && lastImage && firstImage.image_id !== lastImage.image_id && (
        <div className="glass-card p-6 mb-6">
          <p className="font-mono text-xs text-steel-400 tracking-widest mb-4">
            BEFORE / AFTER — DRAG TO COMPARE
          </p>
          <BeforeAfterSlider
            beforeSrc={`/api/images/file/${firstImage.image_id}`}
            afterSrc={`/api/images/file/${lastImage.image_id}`}
          />
        </div>
      )}

      <div className="glass-card p-6">
        <p className="font-mono text-xs text-steel-400 tracking-widest mb-4">
          UPLOADED IMAGES ({images.length})
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {images.map((img) => (
            <div key={img.image_id} className="text-xs text-concrete-300">
              <img
                src={`/api/images/file/${img.image_id}`}
                alt={`${img.source} capture ${img.captured_date}`}
                className="aspect-video w-full object-cover bg-blueprint-800 rounded-md mb-1 border border-blueprint-line/30"
              />
              <span className="font-mono text-[10px] text-steel-400">{img.source}</span> · {img.captured_date}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
