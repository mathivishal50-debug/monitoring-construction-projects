import React from "react";
import { motion } from "framer-motion";

export default function StatCard({ label, value, suffix = "", icon: Icon, accent = "steel", delay = 0 }) {
  const accentClasses = {
    steel: "text-steel-400 bg-steel-500/10 border-steel-500/25",
    safety: "text-safety-400 bg-safety-500/10 border-safety-500/25",
    red: "text-red-400 bg-red-500/10 border-red-500/25",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="glass-card p-5"
    >
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-mono text-concrete-300 tracking-wide">{label}</p>
        {Icon && (
          <div className={`p-1.5 rounded-md border ${accentClasses[accent]}`}>
            <Icon size={14} />
          </div>
        )}
      </div>
      <p className="font-display text-3xl font-semibold text-concrete-100">
        {value}
        <span className="text-lg text-steel-400 ml-0.5">{suffix}</span>
      </p>
    </motion.div>
  );
}
