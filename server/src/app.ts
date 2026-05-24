import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import path from "path";
import { env } from "./config/env";
import { errorHandler } from "./middleware/errorHandler";
import { AppError } from "./utils/AppError";
import { globalLimiter } from "./middleware/rateLimiter";
import { sanitizeBody } from "./middleware/sanitize";
import apiRoutes from "./routes";
import legacyAuthRoutes from "./modules/auth/legacy.auth.routes";
import {
  interviewRouter,
  analyticsRouter,
  resumeRouter,
} from "./modules/legacy/legacy.routes";
import { isGeminiConfigured } from "./services/ai/gemini.client";

const app: Application = express();

app.set("trust proxy", 1);

app.use(helmet());
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);

if (env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.use(globalLimiter);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());
app.use(sanitizeBody);
app.use(compression());

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "success",
    message: "InterviewAI API is healthy",
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
    services: {
      mongodb: true,
      gemini: isGeminiConfigured(),
      geminiModel: env.GEMINI_MODEL,
    },
  });
});

app.use("/api/v1", apiRoutes);
// PrepAI / older client compatibility (same handlers, legacy JSON shape)
app.use("/api/auth", legacyAuthRoutes);
app.use("/api/interviews", interviewRouter);
app.use("/api/analytics", analyticsRouter);
app.use("/api/resume", resumeRouter);

app.use((req, _res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server`, 404));
});

app.use(errorHandler);

export default app;
