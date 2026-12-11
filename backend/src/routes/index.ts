import { Router } from "express";

import { prisma } from "../config/database";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.get(
  "/health",
  asyncHandler(async (req, res) => {
    await prisma.$queryRaw`SELECT 1`;

    return res.status(200).json({
      success: true,
      message: "FAMS API is running",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  })
);

export default router;