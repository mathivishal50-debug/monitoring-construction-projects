import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutGrid, Building2, LogOut, Ruler } from "lucide-react";
import { useAuth } from "../lib/AuthContext.jsx";

export default function AppShell({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const nav = [
    { to: "/", label: "Dashboard", icon: LayoutGrid },
    { to: "/projects", label: "Projects", icon: Building2 },
  ];

  return (
    <div className="min-h-screen blueprint-bg text-concrete-100 font-body flex">
      <aside className="w-64 shrink-0 border-r border-blueprint-line/40 p-6 flex flex-col">
        <div className="flex items-center gap-2 mb-10">
          <Ruler className="text-safety-500" size={22} />
          <span className="font-display font-semibold text-lg tracking-tight">
            Build<span className="text-safety-500">Track</span>
          </span>
        </div>

        <nav className="flex-1 space-y-1">
          {nav.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  active
                    ? "bg-safety-500/15 text-safety-400 border border-safety-500/30"
                    : "text-concrete-300 hover:bg-blueprint-700/50 border border-transparent"
                }`}
              >
                <Icon size={17} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-blueprint-line/40">
          <p className="text-xs text-steel-400 font-mono mb-0.5">{user?.role}</p>
          <p className="text-sm font-medium mb-3">{user?.full_name}</p>
          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            className="flex items-center gap-2 text-sm text-concrete-300 hover:text-safety-400 transition-colors"
          >
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-8 overflow-y-auto">{children}</main>
    </div>
  );
}
