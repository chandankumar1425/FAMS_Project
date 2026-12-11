import { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import prisma from "../config/database";

// ==================== ERROR HANDLER ====================

const handleError = (error: unknown, res: Response) => {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      res.status(409).json({
        success: false,
        message: "Category name already exists",
      });
      return;
    }

    if (error.code === "P2025") {
      res.status(404).json({
        success: false,
        message: "Category not found",
      });
      return;
    }

    if (error.code === "P2003") {
      res.status(409).json({
        success: false,
        message: "Category is linked to existing assets",
      });
      return;
    }
  }

  console.error("Category error:", error);

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

// ==================== VALIDATION ====================

const validateCategory = (body: Request["body"]) => {
  const { name, description, defaultUsefulLife } = body || {};

  if (typeof name !== "string" || !name.trim()) {
    return "Category name is required";
  }

  if (
    description !== undefined &&
    typeof description !== "string"
  ) {
    return "Description must be a string";
  }

  if (
    typeof defaultUsefulLife !== "number" ||
    !Number.isInteger(defaultUsefulLife) ||
    defaultUsefulLife <= 0
  ) {
    return "Useful life must be a positive whole number";
  }

  return null;
};

// ==================== GET ALL CATEGORIES ====================

export const getCategories = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: {
        name: "asc",
      },
    });

    res.status(200).json({
      success: true,
      message: "Categories fetched successfully",
      data: categories,
    });
  } catch (error) {
    handleError(error, res);
  }
};

// ==================== GET CATEGORY BY ID ====================

export const getCategoryById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);

    const category = await prisma.category.findUnique({
      where: { id },
    });

    if (!category) {
      res.status(404).json({
        success: false,
        message: "Category not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    handleError(error, res);
  }
};

// ==================== CREATE CATEGORY ====================

export const createCategory = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const validationError = validateCategory(req.body);

    if (validationError) {
      res.status(400).json({
        success: false,
        message: validationError,
      });
      return;
    }

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    const { name, description, defaultUsefulLife } = req.body;

    const existingCategory = await prisma.category.findFirst({
      where: {
        name: {
          equals: name.trim(),
          mode: "insensitive",
        },
      },
    });

    if (existingCategory) {
      res.status(409).json({
        success: false,
        message: "Category name already exists",
      });
      return;
    }

    const category = await prisma.$transaction(async tx => {
      const previous = null;
      const result = await tx.category.create({
      data: {
        name: name.trim(),
        description: description?.trim() || "",
        defaultUsefulLife,
        createdBy: { connect: { id: req.user.id } },
      },
    });
      await tx.auditLog.create({data:{userId:req.user!.id,action:"CREATE",entityType:"Category",entityId:result.id,oldValues:previous?JSON.parse(JSON.stringify(previous)):Prisma.JsonNull,newValues:JSON.parse(JSON.stringify(result))}});
      return result;
    });

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    handleError(error, res);
  }
};

// ==================== UPDATE CATEGORY ====================

export const updateCategory = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);

    const validationError = validateCategory(req.body);

    if (validationError) {
      res.status(400).json({
        success: false,
        message: validationError,
      });
      return;
    }

    const { name, description, defaultUsefulLife } = req.body;

    const existingCategory = await prisma.category.findFirst({
      where: {
        name: {
          equals: name.trim(),
          mode: "insensitive",
        },
        NOT: { id },
      },
    });

    if (existingCategory) {
      res.status(409).json({
        success: false,
        message: "Category name already exists",
      });
      return;
    }

    const category = await prisma.$transaction(async tx => {
      const previous = await tx.category.findUnique({where:{id}});
      const result = await tx.category.update({
      where: { id },
      data: {
        name: name.trim(),
        description: description?.trim() || "",
        defaultUsefulLife,
      },
    });
      await tx.auditLog.create({data:{userId:req.user!.id,action:"UPDATE",entityType:"Category",entityId:result.id,oldValues:previous?JSON.parse(JSON.stringify(previous)):Prisma.JsonNull,newValues:JSON.parse(JSON.stringify(result))}});
      return result;
    });

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: category,
    });
  } catch (error) {
    handleError(error, res);
  }
};

// ==================== DELETE CATEGORY ====================

export const deleteCategory = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);

    const assetCount = await prisma.asset.count({
      where: {
        categoryId: id,
      },
    });

    if (assetCount > 0) {
      res.status(409).json({
        success: false,
        message: "Cannot delete category linked to existing assets",
      });
      return;
    }

    await prisma.$transaction(async tx => { const old = await tx.category.delete({where:{id}}); await tx.auditLog.create({data:{userId:req.user!.id,action:"DELETE",entityType:"Category",entityId:id,oldValues:JSON.parse(JSON.stringify(old))}}); });

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    handleError(error, res);
  }
};