-- CreateEnum
CREATE TYPE "LeadStatus" AS ENUM ('new', 'contacted', 'qualified', 'proposal', 'won', 'lost');
CREATE TYPE "LeadSource" AS ENUM ('referral', 'linkedin', 'facebook', 'instagram', 'google', 'event', 'cold_outreach', 'website', 'other');
CREATE TYPE "FollowUpKind" AS ENUM ('call', 'email', 'whatsapp', 'meeting', 'note', 'status_change');

-- CreateTable
CREATE TABLE "lead" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "company" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "whatsapp" TEXT,
    "website" TEXT,
    "linkedin" TEXT,
    "facebook" TEXT,
    "instagram" TEXT,
    "x" TEXT,
    "source" "LeadSource" NOT NULL DEFAULT 'other',
    "sourceDetail" TEXT,
    "service" TEXT,
    "budget" TEXT,
    "status" "LeadStatus" NOT NULL DEFAULT 'new',
    "estimatedValue" TEXT,
    "nextFollowUpAt" TIMESTAMP(3),
    "lastContactedAt" TIMESTAMP(3),
    "notes" TEXT,
    "tags" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "lead_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lead_follow_up" (
    "id" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "kind" "FollowUpKind" NOT NULL DEFAULT 'note',
    "note" TEXT,
    "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "nextFollowUpAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lead_follow_up_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "lead_status_createdAt_idx" ON "lead"("status", "createdAt");
CREATE INDEX "lead_nextFollowUpAt_idx" ON "lead"("nextFollowUpAt");
CREATE INDEX "lead_follow_up_leadId_occurredAt_idx" ON "lead_follow_up"("leadId", "occurredAt");

-- AddForeignKey
ALTER TABLE "lead_follow_up" ADD CONSTRAINT "lead_follow_up_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "lead"("id") ON DELETE CASCADE ON UPDATE CASCADE;
