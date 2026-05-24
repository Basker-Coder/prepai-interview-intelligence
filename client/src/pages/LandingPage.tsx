import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Brain,
  Video,
  BarChart3,
  Building2,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const features = [
  {
    icon: Building2,
    title: "Company-Specific Interviews",
    description:
      "Practice with AI interviews tailored to Google, Amazon, TCS, and 30+ top companies.",
  },
  {
    icon: Video,
    title: "Video Mock Interviews",
    description:
      "Real-time webcam interviews with speech analysis and adaptive questioning.",
  },
  {
    icon: Brain,
    title: "AI Evaluation Engine",
    description:
      "Deep scoring on technical accuracy, communication, confidence, and behavioral fit.",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    description:
      "Track progress, identify weaknesses, and get personalized improvement roadmaps.",
  },
];

const companies = [
  "Google", "Amazon", "Microsoft", "Meta", "Netflix", "TCS", "Infosys",
  "Flipkart", "OpenAI", "Nvidia", "Uber", "Adobe",
];

export function LandingPage() {
  return (
    <div className="pt-16">
      <section className="relative overflow-hidden px-6 py-24 md:py-32">
        <div className="mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-accent-500/30 bg-accent-500/10 px-4 py-1.5 text-sm text-accent-300">
              <Sparkles className="h-4 w-4" />
              Enterprise AI Interview Intelligence
            </span>
            <h1 className="mt-8 text-4xl font-bold tracking-tight md:text-6xl lg:text-7xl">
              Ace your dream job with{" "}
              <span className="text-gradient">AI-powered</span> interviews
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-zinc-400">
              Simulate realistic company-specific technical interviews. Get real-time
              feedback, adaptive questions, and enterprise-grade analytics.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link to="/register">
                <Button size="lg" className="glow-accent">
                  Start practicing free
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary" size="lg">
                  Sign in
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="companies" className="border-y border-white/5 py-12">
        <div className="mx-auto max-w-7xl px-6">
          <p className="mb-6 text-center text-sm text-zinc-500">
            Prepare for interviews at leading companies
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {companies.map((name) => (
              <span
                key={name}
                className="rounded-lg border border-white/5 bg-surface-900/50 px-4 py-2 text-sm text-zinc-400"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-center text-3xl font-bold md:text-4xl">
            Everything you need to interview with confidence
          </h2>
          <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card hover className="h-full">
                  <feature.icon className="h-8 w-8 text-accent-400" />
                  <h3 className="mt-4 font-semibold text-white">{feature.title}</h3>
                  <p className="mt-2 text-sm text-zinc-400">{feature.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
