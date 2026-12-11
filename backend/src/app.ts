import dotenv from "dotenv";

dotenv.config();

import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.routes";
import categoryRoutes from "./routes/category.routes";
import modulesRoutes from "./routes/modules.routes";

const app = express();

// ==================== MIDDLEWARE ====================

app.use(helmet());

app.use(
  cors({
    origin:
      process.env.FRONTEND_URL ||
      "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ==================== HEALTH CHECK ====================

app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "FAMS backend is running",
  });
});

// ==================== API ROUTES ====================

app.use("/api/v1/auth", authRoutes);

app.use("/api/v1/categories", categoryRoutes);

// Register additional module routes here.
app.use("/api/v1", modulesRoutes);

// ==================== NOT FOUND ====================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

export default app;