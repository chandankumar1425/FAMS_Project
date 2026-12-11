import { Router } from "express";

import {
  login,
  logout,
  getMe,
} from "../controllers/auth.controller";

import {
  authenticate,
} from "../middlewares/auth.middleware";

const router = Router();

router.post("/login", login);

router.get("/me", authenticate, getMe);

router.post("/logout", logout);

export default router;