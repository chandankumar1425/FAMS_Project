-- FAMS | PostgreSQL schema and fictional sample data
-- Import into a NEW empty database. Demo password: Fams@123
-- Schema from original Prisma migration. No DROP or TRUNCATE.
BEGIN;
SET LOCAL search_path TO public;
-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'FINANCE_MANAGER', 'ACCOUNTANT');

-- CreateEnum
CREATE TYPE "AssetStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'DISPOSED');

-- CreateEnum
CREATE TYPE "ApprovalDecision" AS ENUM ('APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "DepreciationMethod" AS ENUM ('STRAIGHT_LINE');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Category" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "defaultUsefulLife" INTEGER NOT NULL,
    "createdById" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Asset" (
    "id" UUID NOT NULL,
    "assetCode" TEXT NOT NULL,
    "assetName" TEXT NOT NULL,
    "categoryId" UUID NOT NULL,
    "purchaseDate" DATE NOT NULL,
    "purchaseCost" DECIMAL(15,2) NOT NULL,
    "capitalizationDate" DATE NOT NULL,
    "residualValue" DECIMAL(15,2) NOT NULL,
    "usefulLife" INTEGER NOT NULL,
    "depreciationMethod" "DepreciationMethod" NOT NULL DEFAULT 'STRAIGHT_LINE',
    "status" "AssetStatus" NOT NULL DEFAULT 'PENDING',
    "createdById" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Asset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Approval" (
    "id" UUID NOT NULL,
    "assetId" UUID NOT NULL,
    "reviewedById" UUID NOT NULL,
    "decision" "ApprovalDecision" NOT NULL,
    "remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Approval_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Disposal" (
    "id" UUID NOT NULL,
    "assetId" UUID NOT NULL,
    "disposalDate" DATE NOT NULL,
    "saleValue" DECIMAL(15,2) NOT NULL,
    "accumulatedDepreciation" DECIMAL(15,2) NOT NULL,
    "netBookValue" DECIMAL(15,2) NOT NULL,
    "gainLoss" DECIMAL(15,2) NOT NULL,
    "disposedById" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Disposal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "oldValues" JSONB,
    "newValues" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Category_name_key" ON "Category"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Asset_assetCode_key" ON "Asset"("assetCode");

-- CreateIndex
CREATE INDEX "Asset_categoryId_idx" ON "Asset"("categoryId");

-- CreateIndex
CREATE INDEX "Asset_status_idx" ON "Asset"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Disposal_assetId_key" ON "Disposal"("assetId");

-- CreateIndex
CREATE INDEX "AuditLog_entityType_entityId_idx" ON "AuditLog"("entityType", "entityId");

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Asset" ADD CONSTRAINT "Asset_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Asset" ADD CONSTRAINT "Asset_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Approval" ADD CONSTRAINT "Approval_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Approval" ADD CONSTRAINT "Approval_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Disposal" ADD CONSTRAINT "Disposal_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Disposal" ADD CONSTRAINT "Disposal_disposedById_fkey" FOREIGN KEY ("disposedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Sample records
INSERT INTO "User" ("id", "name", "email", "passwordHash", "role", "createdAt", "updatedAt") VALUES
  ('2579a9c1-27c0-5b13-9f06-af5976203626', 'System Administrator', 'admin@fams.com', '$2b$12$xen2GkBciZS9orCQJsxrtu6YVktZh/GPAUSKKC3QLtUCX7gAqiXq2', 'ADMIN', '2024-01-01 08:00:00', '2024-01-01 08:00:00'),
  ('02557dab-6220-57ff-b26b-c8a6f917f556', 'Finance Manager', 'manager@fams.com', '$2b$12$rlVmZrjNfQ5HWS/d.NAXMurEDvcPXFLIjrF8gAI6R3OQkE7O77fCy', 'FINANCE_MANAGER', '2024-01-01 08:00:00', '2024-01-01 08:00:00'),
  ('27a1e007-4407-5d17-aa48-b8c6c06d5dcb', 'Finance Executive', 'executive@fams.com', '$2b$12$AVj0cQ9ky31IdOWMbRIdX.yQriGotYn5Wa3qkLjzQ3.AZWrSHVpK.', 'ACCOUNTANT', '2024-01-01 08:00:00', '2024-01-01 08:00:00');

INSERT INTO "Category" ("id", "name", "description", "defaultUsefulLife", "createdById", "createdAt", "updatedAt") VALUES
  ('667d9e54-fdd1-5561-93f2-63c98c1f5764', 'IT Equipment', 'Computers and servers', 5, '2579a9c1-27c0-5b13-9f06-af5976203626', '2024-01-01 08:00:00', '2024-01-01 08:00:00'),
  ('5e39d748-4aeb-563c-8709-fe94f9a421fd', 'Furniture', 'Office furniture', 10, '2579a9c1-27c0-5b13-9f06-af5976203626', '2024-01-01 08:00:00', '2024-01-01 08:00:00'),
  ('25f516f5-ca6e-55d1-aedc-d7b29ce03552', 'Vehicles', 'Company vehicles', 8, '2579a9c1-27c0-5b13-9f06-af5976203626', '2024-01-01 08:00:00', '2024-01-01 08:00:00'),
  ('58796c18-acb3-58c7-8a73-ded014bd0e8f', 'Machinery', 'Industrial equipment', 15, '2579a9c1-27c0-5b13-9f06-af5976203626', '2024-01-01 08:00:00', '2024-01-01 08:00:00'),
  ('e1e33250-2eb0-5daf-9125-0dc19ddccf25', 'Office Equipment', 'Printers and projectors', 5, '2579a9c1-27c0-5b13-9f06-af5976203626', '2024-01-01 08:00:00', '2024-01-01 08:00:00'),
  ('66b542db-8ded-5aaa-a1f6-1869fe1e074d', 'Electrical Equipment', 'AC and UPS', 5, '2579a9c1-27c0-5b13-9f06-af5976203626', '2024-01-01 08:00:00', '2024-01-01 08:00:00'),
  ('2446867f-abd2-5732-9efb-b0a846e94b39', 'Buildings', 'Commercial properties', 30, '2579a9c1-27c0-5b13-9f06-af5976203626', '2024-01-01 08:00:00', '2024-01-01 08:00:00');

INSERT INTO "Asset" ("id", "assetCode", "assetName", "categoryId", "purchaseDate", "purchaseCost", "capitalizationDate", "residualValue", "usefulLife", "status", "createdById", "createdAt", "updatedAt") VALUES
  ('ab45c41c-29c8-561e-8f44-9d6c8231fb1a', 'AST-001', 'Dell Laptop', '667d9e54-fdd1-5561-93f2-63c98c1f5764', '2024-12-10', 100000, '2024-12-10', 10000, 5, 'APPROVED', '27a1e007-4407-5d17-aa48-b8c6c06d5dcb', '2024-12-10 09:00:00', '2024-12-10 10:00:00'),
  ('06f135e4-0ed4-523f-a9af-4334c9222316', 'AST-002', 'HP Desktop', '667d9e54-fdd1-5561-93f2-63c98c1f5764', '2025-01-01', 60000, '2025-01-01', 5000, 5, 'APPROVED', '27a1e007-4407-5d17-aa48-b8c6c06d5dcb', '2025-01-01 09:00:00', '2025-01-01 10:00:00'),
  ('e43f9812-a13e-5427-8267-accbf51ace6f', 'AST-003', 'Office Furniture', '5e39d748-4aeb-563c-8709-fe94f9a421fd', '2025-02-01', 50000, '2025-02-01', 5000, 10, 'APPROVED', '27a1e007-4407-5d17-aa48-b8c6c06d5dcb', '2025-02-01 09:00:00', '2025-02-01 10:00:00'),
  ('c26a47eb-3cb1-5df2-821c-02869de6811e', 'AST-004', 'Company Car', '25f516f5-ca6e-55d1-aedc-d7b29ce03552', '2025-03-01', 800000, '2025-03-01', 100000, 8, 'APPROVED', '27a1e007-4407-5d17-aa48-b8c6c06d5dcb', '2025-03-01 09:00:00', '2025-03-01 10:00:00'),
  ('824c3214-a8ed-53e9-bd47-975885486bfe', 'AST-005', 'Industrial Machine', '58796c18-acb3-58c7-8a73-ded014bd0e8f', '2025-04-01', 500000, '2025-04-01', 50000, 15, 'APPROVED', '27a1e007-4407-5d17-aa48-b8c6c06d5dcb', '2025-04-01 09:00:00', '2025-04-01 10:00:00'),
  ('eabfebc3-4248-5d51-b6ce-768a579f3f29', 'AST-006', 'Dell Server', '667d9e54-fdd1-5561-93f2-63c98c1f5764', '2025-05-01', 250000, '2025-05-01', 25000, 5, 'APPROVED', '27a1e007-4407-5d17-aa48-b8c6c06d5dcb', '2025-05-01 09:00:00', '2025-05-01 10:00:00'),
  ('df7bba66-a11d-5bc5-9217-f24f5e842d56', 'AST-007', 'Canon Printer', 'e1e33250-2eb0-5daf-9125-0dc19ddccf25', '2026-11-01', 25000, '2026-11-01', 2000, 5, 'PENDING', '27a1e007-4407-5d17-aa48-b8c6c06d5dcb', '2026-11-01 09:00:00', '2026-11-01 09:00:00'),
  ('a673d026-4e0c-5770-b447-3134c5bc444b', 'AST-008', 'Air Conditioner', '66b542db-8ded-5aaa-a1f6-1869fe1e074d', '2026-11-02', 45000, '2026-11-02', 5000, 5, 'PENDING', '27a1e007-4407-5d17-aa48-b8c6c06d5dcb', '2026-11-02 09:00:00', '2026-11-02 09:00:00'),
  ('dc4d4e35-7ac8-5900-9bed-5e012388aa15', 'AST-009', 'Conference Table', '5e39d748-4aeb-563c-8709-fe94f9a421fd', '2026-11-03', 35000, '2026-11-03', 3000, 10, 'REJECTED', '27a1e007-4407-5d17-aa48-b8c6c06d5dcb', '2026-11-03 09:00:00', '2026-11-03 10:00:00'),
  ('4f614995-f9e8-59bd-a96e-218b70e39b08', 'AST-010', 'Office Projector', 'e1e33250-2eb0-5daf-9125-0dc19ddccf25', '2024-06-01', 40000, '2024-06-01', 4000, 5, 'DISPOSED', '27a1e007-4407-5d17-aa48-b8c6c06d5dcb', '2024-06-01 09:00:00', '2026-06-01 10:00:00');

INSERT INTO "Approval" ("id", "assetId", "reviewedById", "decision", "remarks", "createdAt") VALUES
  ('77750cb2-43ce-5046-a475-26e302951f55', 'ab45c41c-29c8-561e-8f44-9d6c8231fb1a', '02557dab-6220-57ff-b26b-c8a6f917f556', 'APPROVED', 'Invoice verified', '2024-12-10 10:00:00'),
  ('62ab060e-ff63-5a92-ba5a-9cb65a093d91', '06f135e4-0ed4-523f-a9af-4334c9222316', '02557dab-6220-57ff-b26b-c8a6f917f556', 'APPROVED', 'Invoice verified', '2025-01-01 10:00:00'),
  ('19d15a7e-bfe2-5020-a8a5-5f5156025b59', 'e43f9812-a13e-5427-8267-accbf51ace6f', '02557dab-6220-57ff-b26b-c8a6f917f556', 'APPROVED', 'Invoice verified', '2025-02-01 10:00:00'),
  ('3fc7f2be-e420-50e0-80a3-d1ee5d41ce7b', 'c26a47eb-3cb1-5df2-821c-02869de6811e', '02557dab-6220-57ff-b26b-c8a6f917f556', 'APPROVED', 'Invoice verified', '2025-03-01 10:00:00'),
  ('50f8261d-03a8-5660-95d8-f251bc5d4648', '824c3214-a8ed-53e9-bd47-975885486bfe', '02557dab-6220-57ff-b26b-c8a6f917f556', 'APPROVED', 'Invoice verified', '2025-04-01 10:00:00'),
  ('be9292f5-f5ca-5db0-80b6-dc6dfe1eebfc', 'eabfebc3-4248-5d51-b6ce-768a579f3f29', '02557dab-6220-57ff-b26b-c8a6f917f556', 'APPROVED', 'Invoice verified', '2025-05-01 10:00:00'),
  ('f3256c68-d9ea-5dd9-9387-593d79ca1b37', 'dc4d4e35-7ac8-5900-9bed-5e012388aa15', '02557dab-6220-57ff-b26b-c8a6f917f556', 'REJECTED', 'Verify invoice details', '2026-11-03 10:00:00'),
  ('aed974dd-a1aa-5db5-8e9a-0c7e89779546', '4f614995-f9e8-59bd-a96e-218b70e39b08', '02557dab-6220-57ff-b26b-c8a6f917f556', 'APPROVED', 'Invoice verified', '2024-06-01 10:00:00');

INSERT INTO "Disposal" ("id", "assetId", "disposalDate", "saleValue", "accumulatedDepreciation", "netBookValue", "gainLoss", "disposedById", "createdAt") VALUES
  ('42ed2643-afb0-582b-b967-599674e2fb5a', '4f614995-f9e8-59bd-a96e-218b70e39b08', '2026-06-01', 28000, 14400, 25600, 2400, '02557dab-6220-57ff-b26b-c8a6f917f556', '2026-06-01 10:00:00');

INSERT INTO "AuditLog" ("id", "userId", "action", "entityType", "entityId", "oldValues", "newValues", "createdAt") VALUES
  ('d79c8ac2-f326-5617-8657-d60846e3b67b', '2579a9c1-27c0-5b13-9f06-af5976203626', 'CREATE', 'CATEGORY', '667d9e54-fdd1-5561-93f2-63c98c1f5764', NULL, '{"name": "IT Equipment", "defaultUsefulLife": 5}', '2024-01-01 08:00:00'),
  ('2637991c-14ac-510e-a34c-7d3c7c172077', '2579a9c1-27c0-5b13-9f06-af5976203626', 'CREATE', 'CATEGORY', '5e39d748-4aeb-563c-8709-fe94f9a421fd', NULL, '{"name": "Furniture", "defaultUsefulLife": 10}', '2024-01-01 08:00:00'),
  ('5b14990f-a7a8-58fa-b480-a6a9e1063981', '2579a9c1-27c0-5b13-9f06-af5976203626', 'CREATE', 'CATEGORY', '25f516f5-ca6e-55d1-aedc-d7b29ce03552', NULL, '{"name": "Vehicles", "defaultUsefulLife": 8}', '2024-01-01 08:00:00'),
  ('3ebfd614-e9ec-5c04-9cac-744ccc00645a', '2579a9c1-27c0-5b13-9f06-af5976203626', 'CREATE', 'CATEGORY', '58796c18-acb3-58c7-8a73-ded014bd0e8f', NULL, '{"name": "Machinery", "defaultUsefulLife": 15}', '2024-01-01 08:00:00'),
  ('92ffa102-c270-511e-96da-48e1cddcbaf2', '2579a9c1-27c0-5b13-9f06-af5976203626', 'CREATE', 'CATEGORY', 'e1e33250-2eb0-5daf-9125-0dc19ddccf25', NULL, '{"name": "Office Equipment", "defaultUsefulLife": 5}', '2024-01-01 08:00:00'),
  ('39936df5-bb66-5ce7-b608-4c9da65af277', '2579a9c1-27c0-5b13-9f06-af5976203626', 'CREATE', 'CATEGORY', '66b542db-8ded-5aaa-a1f6-1869fe1e074d', NULL, '{"name": "Electrical Equipment", "defaultUsefulLife": 5}', '2024-01-01 08:00:00'),
  ('7ac92f7e-c4dc-5339-afc5-888775d8d756', '2579a9c1-27c0-5b13-9f06-af5976203626', 'CREATE', 'CATEGORY', '2446867f-abd2-5732-9efb-b0a846e94b39', NULL, '{"name": "Buildings", "defaultUsefulLife": 30}', '2024-01-01 08:00:00'),
  ('9ed690a1-4e2a-57c8-865c-7d086d81b74d', '27a1e007-4407-5d17-aa48-b8c6c06d5dcb', 'CREATE', 'ASSET', 'ab45c41c-29c8-561e-8f44-9d6c8231fb1a', NULL, '{"assetCode": "AST-001", "status": "PENDING"}', '2024-12-10 09:00:00'),
  ('2da013f0-cd17-5a33-9a30-43f7e6101606', '02557dab-6220-57ff-b26b-c8a6f917f556', 'APPROVED', 'ASSET', 'ab45c41c-29c8-561e-8f44-9d6c8231fb1a', '{"status": "PENDING"}', '{"status": "APPROVED"}', '2024-12-10 10:00:00'),
  ('478ae04b-c1ce-5357-8c86-e70a15cda737', '27a1e007-4407-5d17-aa48-b8c6c06d5dcb', 'CREATE', 'ASSET', '06f135e4-0ed4-523f-a9af-4334c9222316', NULL, '{"assetCode": "AST-002", "status": "PENDING"}', '2025-01-01 09:00:00'),
  ('e77840e2-43f4-5245-a91b-746e6187230a', '02557dab-6220-57ff-b26b-c8a6f917f556', 'APPROVED', 'ASSET', '06f135e4-0ed4-523f-a9af-4334c9222316', '{"status": "PENDING"}', '{"status": "APPROVED"}', '2025-01-01 10:00:00'),
  ('7f13312d-7c88-557c-b440-ef141c2ceec6', '27a1e007-4407-5d17-aa48-b8c6c06d5dcb', 'CREATE', 'ASSET', 'e43f9812-a13e-5427-8267-accbf51ace6f', NULL, '{"assetCode": "AST-003", "status": "PENDING"}', '2025-02-01 09:00:00'),
  ('cbb86e15-e97b-5aae-82c2-cc672e05e1a7', '02557dab-6220-57ff-b26b-c8a6f917f556', 'APPROVED', 'ASSET', 'e43f9812-a13e-5427-8267-accbf51ace6f', '{"status": "PENDING"}', '{"status": "APPROVED"}', '2025-02-01 10:00:00'),
  ('78fd0eca-3eb2-5cf6-b7e8-33c59ec9c866', '27a1e007-4407-5d17-aa48-b8c6c06d5dcb', 'CREATE', 'ASSET', 'c26a47eb-3cb1-5df2-821c-02869de6811e', NULL, '{"assetCode": "AST-004", "status": "PENDING"}', '2025-03-01 09:00:00'),
  ('06b3bdb5-5b08-5800-8dba-ad8ea7d03ce6', '02557dab-6220-57ff-b26b-c8a6f917f556', 'APPROVED', 'ASSET', 'c26a47eb-3cb1-5df2-821c-02869de6811e', '{"status": "PENDING"}', '{"status": "APPROVED"}', '2025-03-01 10:00:00'),
  ('7c689782-9bda-5e42-85ba-112a220f8b43', '27a1e007-4407-5d17-aa48-b8c6c06d5dcb', 'CREATE', 'ASSET', '824c3214-a8ed-53e9-bd47-975885486bfe', NULL, '{"assetCode": "AST-005", "status": "PENDING"}', '2025-04-01 09:00:00'),
  ('4cac140b-c60f-5a5a-9402-4a88c54ab79f', '02557dab-6220-57ff-b26b-c8a6f917f556', 'APPROVED', 'ASSET', '824c3214-a8ed-53e9-bd47-975885486bfe', '{"status": "PENDING"}', '{"status": "APPROVED"}', '2025-04-01 10:00:00'),
  ('5b098d8b-039f-57ef-a5af-c7ed3605a3a1', '27a1e007-4407-5d17-aa48-b8c6c06d5dcb', 'CREATE', 'ASSET', 'eabfebc3-4248-5d51-b6ce-768a579f3f29', NULL, '{"assetCode": "AST-006", "status": "PENDING"}', '2025-05-01 09:00:00'),
  ('59a71b5c-b3f8-57da-8256-eddca2603050', '02557dab-6220-57ff-b26b-c8a6f917f556', 'APPROVED', 'ASSET', 'eabfebc3-4248-5d51-b6ce-768a579f3f29', '{"status": "PENDING"}', '{"status": "APPROVED"}', '2025-05-01 10:00:00'),
  ('046b2869-cb2e-5a30-ade9-bf28be453a86', '27a1e007-4407-5d17-aa48-b8c6c06d5dcb', 'CREATE', 'ASSET', 'df7bba66-a11d-5bc5-9217-f24f5e842d56', NULL, '{"assetCode": "AST-007", "status": "PENDING"}', '2026-11-01 09:00:00'),
  ('92847e1e-0acb-59ea-aae6-9bd1042836a6', '27a1e007-4407-5d17-aa48-b8c6c06d5dcb', 'CREATE', 'ASSET', 'a673d026-4e0c-5770-b447-3134c5bc444b', NULL, '{"assetCode": "AST-008", "status": "PENDING"}', '2026-11-02 09:00:00'),
  ('4e103395-5f00-5a83-9637-d2767a500580', '27a1e007-4407-5d17-aa48-b8c6c06d5dcb', 'CREATE', 'ASSET', 'dc4d4e35-7ac8-5900-9bed-5e012388aa15', NULL, '{"assetCode": "AST-009", "status": "PENDING"}', '2026-11-03 09:00:00'),
  ('47fc46cd-49fe-54ee-9ac0-fa5df20bcdff', '02557dab-6220-57ff-b26b-c8a6f917f556', 'REJECTED', 'ASSET', 'dc4d4e35-7ac8-5900-9bed-5e012388aa15', '{"status": "PENDING"}', '{"status": "REJECTED"}', '2026-11-03 10:00:00'),
  ('bc2412d6-c032-56f0-a71f-1efbcd30cdb1', '27a1e007-4407-5d17-aa48-b8c6c06d5dcb', 'CREATE', 'ASSET', '4f614995-f9e8-59bd-a96e-218b70e39b08', NULL, '{"assetCode": "AST-010", "status": "PENDING"}', '2024-06-01 09:00:00'),
  ('05715448-8232-53db-b34b-2f5d018c3fc0', '02557dab-6220-57ff-b26b-c8a6f917f556', 'APPROVED', 'ASSET', '4f614995-f9e8-59bd-a96e-218b70e39b08', '{"status": "PENDING"}', '{"status": "APPROVED"}', '2024-06-01 10:00:00'),
  ('7d1dd9fa-154d-582f-8972-2e574f864985', '02557dab-6220-57ff-b26b-c8a6f917f556', 'DISPOSE', 'ASSET', '4f614995-f9e8-59bd-a96e-218b70e39b08', '{"status": "APPROVED"}', '{"status": "DISPOSED", "gainLoss": 2400}', '2026-06-01 10:00:00');

COMMIT;

-- Verification
SELECT "status", count(*) FROM "Asset" GROUP BY "status" ORDER BY "status";
