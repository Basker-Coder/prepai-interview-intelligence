import { motion } from "framer-motion";
import {
  Video,
  TrendingUp,
  Target,
  Clock,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/store/authStore";

const stats = [
  { label: "Interviews Completed", value: "0", icon: Video, change: "Start your first" },
  { label: "Average Score", value: "—", icon: TrendingUp, change: "No data yet" },
  { label: "Readiness Score", value: "—", icon: Target, change: "Complete interviews" },
  { label: "Practice Time", value: "0h", icon: Clock, change: "This week" },
];

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold md:text-3xl">
          Welcome back, {user?.firstName}
        </h1>
        <p className="mt-1 text-zinc-400">
          {user?.specialization
            ? `Preparing for ${user.specialization} roles`
            : "Set your specialization in profile to personalize interviews"}
        </p>
      </motion.div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-zinc-500">{stat.label}</p>
                  <p className="mt-1 text-2xl font-bold text-white">{stat.value}</p>
                  <p className="mt-1 text-xs text-zinc-500">{stat.change}</p>
                </div>
                <stat.icon className="h-5 w-5 text-accent-400" />
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card className="relative overflow-hidden">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-accent-500/10 blur-2xl" />
          <h2 className="text-lg font-semibold">Start a mock interview</h2>
          <p className="mt-2 text-sm text-zinc-400">
            Choose a company, role, and difficulty. Our AI adapts questions in real time
            based on your performance.
          </p>
          <Link to="/interview/setup" className="mt-6 inline-block">
            <Button>
              Configure interview
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold">Quick actions</h2>
          <div className="mt-4 space-y-2">
            {[
              { to: "/companies", label: "Explore companies" },
              { to: "/resume", label: "Analyze resume with AI" },
              { to: "/analytics", label: "View performance analytics" },
            ].map((action) => (
              <Link
                key={action.to}
                to={action.to}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm text-zinc-300 transition-colors hover:bg-surface-800"
              >
                {action.label}
                <ArrowRight className="h-4 w-4 text-zinc-500" />
              </Link>
            ))}
          </div>
        </Card>
      </div>

      <Card className="mt-8 border-dashed border-accent-500/20">
        <p className="text-center text-sm text-zinc-500">
          Phase 5–9 features (Company engine, AI interviews, Analytics, Admin) coming in
          next implementation phases.
        </p>
      </Card>
    </div>
  );
}
