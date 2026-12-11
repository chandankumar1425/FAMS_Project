// import { PrismaClient, Role } from "@prisma/client";
// import bcrypt from "bcryptjs";

// const prisma = new PrismaClient();

// async function main() {
//   console.log("Starting database seeding...");

//   // ======================================
//   // CREATE DEMO USERS
//   // ======================================

//   const passwordHash = await bcrypt.hash(
//     "Fams@123",
//     12
//   );

//   const admin = await prisma.user.upsert({
//     where: {
//       email: "admin@fams.demo",
//     },
//     update: {},
//     create: {
//       name: "System Administrator",
//       email: "admin@fams.demo",
//       passwordHash,
//       role: Role.ADMIN,
//       isActive: true,
//     },
//   });

//   const manager = await prisma.user.upsert({
//     where: {
//       email: "manager@fams.demo",
//     },
//     update: {},
//     create: {
//       name: "Finance Manager",
//       email: "manager@fams.demo",
//       passwordHash,
//       role: Role.FINANCE_MANAGER,
//       isActive: true,
//     },
//   });

//   const accountant = await prisma.user.upsert({
//     where: {
//       email: "accountant@fams.demo",
//     },
//     update: {},
//     create: {
//       name: "Finance Executive",
//       email: "accountant@fams.demo",
//       passwordHash,
//       role: Role.ACCOUNTANT,
//       isActive: true,
//     },
//   });

//   console.log("Demo users created");

//   // ======================================
//   // CREATE CATEGORIES
//   // ======================================

//   const categories = [
//     {
//       name: "IT Equipment",
//       description:
//         "Computers, laptops, printers and servers",
//       defaultUsefulLife: 5,
//     },
//     {
//       name: "Furniture",
//       description:
//         "Office chairs, tables and workstations",
//       defaultUsefulLife: 10,
//     },
//     {
//       name: "Vehicles",
//       description:
//         "Company cars and commercial vehicles",
//       defaultUsefulLife: 8,
//     },
//     {
//       name: "Machinery",
//       description:
//         "Industrial machinery and equipment",
//       defaultUsefulLife: 15,
//     },
//   ];

//   for (const category of categories) {
//     await prisma.category.upsert({
//       where: {
//         name: category.name,
//       },
//       update: {},
//       create: {
//         ...category,
//         createdById: admin.id,
//       },
//     });
//   }

//   console.log("Categories created");

//   // ======================================
//   // FETCH CATEGORY IDS
//   // ======================================

//   const itCategory =
//     await prisma.category.findUniqueOrThrow({
//       where: {
//         name: "IT Equipment",
//       },
//     });

//   const furnitureCategory =
//     await prisma.category.findUniqueOrThrow({
//       where: {
//         name: "Furniture",
//       },
//     });

//   const vehicleCategory =
//     await prisma.category.findUniqueOrThrow({
//       where: {
//         name: "Vehicles",
//       },
//     });

//   const machineryCategory =
//     await prisma.category.findUniqueOrThrow({
//       where: {
//         name: "Machinery",
//       },
//     });

//   // ======================================
//   // SAMPLE ASSETS
//   // ======================================

//   const assets = [
//     {
//       assetCode: "AST-001",
//       assetName: "Dell Office Computer",
//       description: "Finance department computer",
//       categoryId: itCategory.id,
//       purchaseDate: new Date("2024-01-01"),
//       capitalizationDate: new Date("2024-01-01"),
//       purchaseCost: "100000.00",
//       residualValue: "10000.00",
//       usefulLife: 5,
//       status: "APPROVED" as const,
//     },
//     {
//       assetCode: "AST-002",
//       assetName: "Office Furniture",
//       description: "Office chairs and tables",
//       categoryId: furnitureCategory.id,
//       purchaseDate: new Date("2024-06-01"),
//       capitalizationDate: new Date("2024-06-01"),
//       purchaseCost: "250000.00",
//       residualValue: "25000.00",
//       usefulLife: 10,
//       status: "APPROVED" as const,
//     },
//     {
//       assetCode: "AST-003",
//       assetName: "Company Vehicle",
//       description: "Official company vehicle",
//       categoryId: vehicleCategory.id,
//       purchaseDate: new Date("2025-01-01"),
//       capitalizationDate: new Date("2025-01-01"),
//       purchaseCost: "1200000.00",
//       residualValue: "200000.00",
//       usefulLife: 8,
//       status: "APPROVED" as const,
//     },
//     {
//       assetCode: "AST-004",
//       assetName: "Industrial Generator",
//       description: "Power backup equipment",
//       categoryId: machineryCategory.id,
//       purchaseDate: new Date("2025-04-01"),
//       capitalizationDate: new Date("2025-04-01"),
//       purchaseCost: "500000.00",
//       residualValue: "50000.00",
//       usefulLife: 15,
//       status: "APPROVED" as const,
//     },
//     {
//       assetCode: "AST-005",
//       assetName: "HP Laser Printer",
//       description: "Finance department printer",
//       categoryId: itCategory.id,
//       purchaseDate: new Date("2026-01-01"),
//       capitalizationDate: new Date("2026-01-01"),
//       purchaseCost: "45000.00",
//       residualValue: "5000.00",
//       usefulLife: 5,
//       status: "PENDING" as const,
//     },
//   ];

//   for (const asset of assets) {
//     await prisma.$transaction(async (tx) => {
//       const existing = await tx.asset.findUnique({
//         where: {
//           assetCode: asset.assetCode,
//         },
//       });

//       if (existing) {
//         return;
//       }

//       const createdAsset = await tx.asset.create({
//         data: {
//           ...asset,
//           createdById: accountant.id,
//           depreciationMethod: "STRAIGHT_LINE",
//         },
//       });

//       await tx.auditLog.create({
//         data: {
//           userId: accountant.id,
//           action: "ASSET_CREATED",
//           entityType: "ASSET",
//           entityId: createdAsset.id,
//           newValues: {
//             assetCode: createdAsset.assetCode,
//             assetName: createdAsset.assetName,
//             status: "PENDING",
//           },
//         },
//       });

//       if (asset.status === "APPROVED") {
//         await tx.approval.create({
//           data: {
//             assetId: createdAsset.id,
//             reviewedById: manager.id,
//             decision: "APPROVED",
//             remarks: "Approved sample asset",
//           },
//         });

//         await tx.auditLog.create({
//           data: {
//             userId: manager.id,
//             action: "ASSET_APPROVED",
//             entityType: "ASSET",
//             entityId: createdAsset.id,
//             oldValues: {
//               status: "PENDING",
//             },
//             newValues: {
//               status: "APPROVED",
//             },
//           },
//         });
//       }
//     });
//   }

//   console.log("Sample assets created");

//   console.log(`
//     Database seeding completed.

//     Admin:
//     admin@fams.demo

//     Finance Manager:
//     manager@fams.demo

//     Accountant:
//     accountant@fams.demo

//     Demo password:
//     Fams@123
//   `);
// }

// main()
//   .catch((error) => {
//     console.error("Seeding failed:", error);
//     process.exitCode = 1;
//   })
//   .finally(async () => {
//     await prisma.$disconnect();
//   });


import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Fams@123", 12);

  const users = [
    {
      name: "System Administrator",
      email: "admin@fams.com",
      role: Role.ADMIN,
    },
    {
      name: "Finance Manager",
      email: "manager@fams.com",
      role: Role.FINANCE_MANAGER,
    },
    {
      name: "Finance Executive",
      email: "executive@fams.com",
      role: Role.ACCOUNTANT,
    },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: {
        email: user.email,
      },
      update: {},
      create: {
        ...user,
        passwordHash,
        isActive: true,
      },
    });

    console.log(`User created or already exists: ${user.email}`);
  }

  console.log("Database seeding completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    throw error;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });