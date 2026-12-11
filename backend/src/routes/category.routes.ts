import { Router } from "express";

import {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/category.controller";

import {
  authenticate,
  authorize,
} from "../middlewares/auth.middleware";

const router = Router();

// All category routes require authentication
router.use(authenticate);

// All authenticated users can view categories
router.get("/", getCategories);

router.get("/:id", getCategoryById);

// Admin and Finance Manager can create categories
router.post(
  "/",
  authorize("ADMIN", "FINANCE_MANAGER"),
  createCategory
);

// Admin and Finance Manager can update categories
router.put(
  "/:id",
  authorize("ADMIN", "FINANCE_MANAGER"),
  updateCategory
);

// Only Admin can delete categories
router.delete(
  "/:id",
  authorize("ADMIN"),
  deleteCategory
);

export default router;