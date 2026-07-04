import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Ruler, ArrowRight } from "lucide-react";
import { useAuth } from "../lib/AuthContext.jsx";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen blueprint-bg flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm"
      >
        <div className="flex items-center gap-2 mb-8 justify-center">
          <Ruler className="text-safety-500" size={26} />
          <span className="font-display font-semibold text-2xl tracking-tight text-concrete-100">
            Build<span className="text-safety-500">Track</span>
          </span>
        </div>

        <div className="glass-card p-8">
          <p className="font-mono text-xs text-steel-400 mb-1 tracking-widest">
            SITE ACCESS · LOGIN
          </p>
          <h1 className="font-display text-xl font-semibold mb-6">
            Sign in to your project
          </h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-concrete-300 mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-blueprint-800/70 border border-blueprint-line/50 rounded-lg px-3 py-2.5 text-sm text-concrete-100 focus:border-safety-500/60 outline-none transition-colors"
                placeholder="you@site.com"
              />
            </div>
            <div>
              <label className="block text-xs text-concrete-300 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-blueprint-800/70 border border-blueprint-line/50 rounded-lg px-3 py-2.5 text-sm text-concrete-100 focus:border-safety-500/60 outline-none transition-colors"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-safety-500 hover:bg-safety-400 disabled:opacity-60 text-blueprint-950 font-medium rounded-lg px-4 py-2.5 flex items-center justify-center gap-2 transition-colors"
            >
              {loading ? "Signing in…" : "Sign in"}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-steel-400 font-mono mt-6">
          ADMIN · ENGINEER · SITE SUPERVISOR
        </p>
      </motion.div>
    </div>
  );
}
