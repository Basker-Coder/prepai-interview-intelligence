import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Video,
  FileText,
  BarChart3,
  User,
  Settings,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";

const navItems = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/companies", icon: Building2, label: "Companies" },
  { to: "/interview/setup", icon: Video, label: "Mock Interview" },
  { to: "/resume", icon: FileText, label: "Resume AI" },
  { to: "/analytics", icon: BarChart3, label: "Analytics" },
  { to: "/profile", icon: User, label: "Profile" },
  { to: "/settings", icon: Settings, label: "Settings" },
];

export function Sidebar() {
  const user = useAuthStore((s) => s.user);

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-white/5 glass">
      <div className="flex items-center gap-2 px-6 py-5 border-b border-white/5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-500/20">
          <Sparkles className="h-5 w-5 text-accent-400" />
        </div>
        <div>
          <span className="font-semibold text-white">InterviewAI</span>
          <p className="text-xs text-zinc-500">Intelligence Platform</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                isActive
                  ? "bg-accent-500/15 text-accent-300"
                  : "text-zinc-400 hover:bg-surface-800 hover:text-zinc-100"
              )
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/5 p-4">
        <div className="flex items-center gap-3 rounded-lg px-3 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-500/30 text-sm font-medium text-accent-300">
            {user?.firstName?.[0]}
            {user?.lastName?.[0]}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-zinc-200">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="truncate text-xs text-zinc-500 capitalize">{user?.role}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
