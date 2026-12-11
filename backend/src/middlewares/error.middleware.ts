import {
  Request,
  Response,
  NextFunction,
} from "express";

import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { AppError } from "../utils/AppError";
import { env } from "../config/env";

export function errorMiddleware(
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (res.headersSent) {
    return next(error);
  }

  // Custom application errors

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  // Zod validation errors

  if (error instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: error.errors.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  // Prisma database errors

  if (
    error instanceof
    Prisma.PrismaClientKnownRequestError
  ) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A record with this value already exists",
      });
    }

    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Requested record not found",
      });
    }

    if (error.code === "P2003") {
      return res.status(409).json({
        success: false,
        message:
          "Operation cannot be completed because related records exist",
      });
    }

    if (error.code === "P2004") {
      return res.status(400).json({
        success: false,
        message:
          "Data violates a database constraint",
      });
    }
  }

  // Invalid JSON request body

  if (
    error instanceof SyntaxError &&
    "body" in error
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body",
    });
  }

  // Unexpected errors

  console.error(error);

  return res.status(500).json({
    success: false,
    message: "Internal server error",

    ...(env.NODE_ENV === "development" &&
    error instanceof Error
      ? {
          details: error.message,
          stack: error.stack,
        }
      : {}),
  });
}