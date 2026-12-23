-- AlterTable: add roles[] for Hiring Lens filtering/highlighting
ALTER TABLE "Skill" ADD COLUMN "roles" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "Experience" ADD COLUMN "roles" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "Project" ADD COLUMN "roles" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

-- AlterTable: switch SkillCategory.color default from hex to design token name
ALTER TABLE "SkillCategory" ALTER COLUMN "color" SET DEFAULT 'lens';

-- Data migration: convert existing hex colors to the nearest semantic token preset
UPDATE "SkillCategory"
SET "color" = CASE
  WHEN LOWER("color") IN ('lens', 'ink', 'lime', 'teal', 'sky', 'rose', 'amber', 'green') THEN LOWER("color")
  WHEN LOWER("color") IN ('#3b82f6', '#2563eb', '#0ea5e9', '#2f86d6') THEN 'sky'
  WHEN LOWER("color") IN ('#10b981', '#22c55e', '#16a34a', '#2e9d68', '#176d47') THEN 'green'
  WHEN LOWER("color") IN ('#f59e0b', '#eab308', '#d97706', '#d08a1e', '#8f5408') THEN 'amber'
  WHEN LOWER("color") IN ('#14b8a6', '#0d9488', '#0e8a8a') THEN 'teal'
  WHEN LOWER("color") IN ('#f43f5e', '#e11d48', '#ef4444', '#d6456b') THEN 'rose'
  WHEN LOWER("color") IN ('#84cc16', '#65a30d', '#d7f36b', '#4e6b00') THEN 'lime'
  WHEN LOWER("color") IN ('#64748b', '#475569', '#334155', '#5e6a7d') THEN 'ink'
  ELSE 'lens'
END;

-- CreateTable: RoleLens (Hiring Lens headline & summary per target role)
CREATE TABLE "RoleLens" (
    "id" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "labelTh" TEXT NOT NULL,
    "labelEn" TEXT NOT NULL,
    "headlineTh" TEXT NOT NULL,
    "headlineEn" TEXT NOT NULL,
    "summaryTh" TEXT NOT NULL,
    "summaryEn" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RoleLens_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RoleLens_role_key" ON "RoleLens"("role");
