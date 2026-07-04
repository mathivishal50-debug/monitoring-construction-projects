import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, MapPin, Calendar } from "lucide-react";
import api from "../lib/api.js";

const statusStyles = {
  ACTIVE: "text-steel-400 border-steel-500/30 bg-steel-500/10",
  COMPLETED: "text-safety-400 border-safety-500/30 bg-safety-500/10",
  DELAYED: "text-red-400 border-red-500/30 bg-red-500/10",
  ON_HOLD: "text-concrete-300 border-concrete-300/30 bg-concrete-300/10",
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", location: "", start_date: "", deadline: "" });

  const load = () => api.get("/projects").then((res) => setProjects(res.data));

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post("/projects", form);
    setForm({ name: "", location: "", start_date: "", deadline: "" });
    setShowForm(false);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="font-mono text-xs text-steel-400 tracking-widest mb-1">
            ALL SITES
          </p>
          <h1 className="font-display text-2xl font-semibold">Projects</h1>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-2 bg-safety-500 hover:bg-safety-400 text-blueprint-950 font-medium rounded-lg px-4 py-2 text-sm transition-colors"
        >
          <Plus size={16} /> New project
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="glass-card p-6 mb-6 grid grid-cols-2 gap-4">
          <input
            required
            placeholder="Project name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="bg-blueprint-800/70 border border-blueprint-line/50 rounded-lg px-3 py-2 text-sm col-span-2"
          />
          <input
            placeholder="Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="bg-blueprint-800/70 border border-blueprint-line/50 rounded-lg px-3 py-2 text-sm"
          />
          <div />
          <div>
            <label className="text-xs text-concrete-300 block mb-1">Start date</label>
            <input
              required
              type="date"
              value={form.start_date}
              onChange={(e) => setForm({ ...form, start_date: e.target.value })}
              className="bg-blueprint-800/70 border border-blueprint-line/50 rounded-lg px-3 py-2 text-sm w-full"
            />
          </div>
          <div>
            <label className="text-xs text-concrete-300 block mb-1">Deadline</label>
            <input
              required
              type="date"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              className="bg-blueprint-800/70 border border-blueprint-line/50 rounded-lg px-3 py-2 text-sm w-full"
            />
          </div>
          <button
            type="submit"
            className="col-span-2 bg-safety-500 hover:bg-safety-400 text-blueprint-950 font-medium rounded-lg px-4 py-2 text-sm"
          >
            Create project
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((p) => (
          <Link to={`/projects/${p.project_id}`} key={p.project_id} className="glass-card p-5 hover:border-safety-500/40 transition-colors block">
            <div className="flex items-center justify-between mb-3">
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${statusStyles[p.status] || statusStyles.ACTIVE}`}>
                {p.status}
              </span>
            </div>
            <h3 className="font-display font-semibold text-lg mb-2">{p.name}</h3>
            {p.location && (
              <p className="text-sm text-concrete-300 flex items-center gap-1.5 mb-1">
                <MapPin size={13} /> {p.location}
              </p>
            )}
            <p className="text-sm text-concrete-300 flex items-center gap-1.5">
              <Calendar size={13} /> Due {p.deadline}
            </p>
          </Link>
        ))}
        {projects.length === 0 && (
          <p className="text-sm text-steel-400 col-span-full">
            No projects yet. Create one to start tracking progress.
          </p>
        )}
      </div>
    </div>
  );
}
