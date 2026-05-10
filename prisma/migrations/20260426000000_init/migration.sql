-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "dream_records" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "clientRecordId" TEXT,
    "title" TEXT,
    "rawAudioUrl" TEXT,
    "processedAudioUrl" TEXT,
    "rawTranscript" TEXT,
    "editedTranscript" TEXT,
    "finalInputText" TEXT,
    "summary" TEXT,
    "fullNarrative" TEXT,
    "analysisText" TEXT,
    "analysisDisclaimer" TEXT,
    "coverImageUrl" TEXT,
    "coverImagePrompt" TEXT,
    "coverThumbnailUrl" TEXT,
    "emotionTags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "symbolTags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "sceneTags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "status" TEXT NOT NULL,
    "lastErrorCode" TEXT,
    "lastErrorMessage" TEXT,
    "generationVersion" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "dream_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dream_structures" (
    "id" TEXT NOT NULL,
    "dreamRecordId" TEXT NOT NULL,
    "charactersJson" JSONB NOT NULL DEFAULT '[]',
    "locationsJson" JSONB NOT NULL DEFAULT '[]',
    "objectsJson" JSONB NOT NULL DEFAULT '[]',
    "emotionsJson" JSONB NOT NULL DEFAULT '[]',
    "symbolsJson" JSONB NOT NULL DEFAULT '[]',
    "plotJson" JSONB NOT NULL DEFAULT '[]',
    "visualStyleHintsJson" JSONB NOT NULL DEFAULT '[]',
    "safetyFlagsJson" JSONB NOT NULL DEFAULT '[]',
    "sourceTextHash" TEXT NOT NULL,
    "modelProvider" TEXT NOT NULL,
    "modelName" TEXT NOT NULL,
    "modelVersion" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dream_structures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dream_keyframes" (
    "id" TEXT NOT NULL,
    "dreamRecordId" TEXT NOT NULL,
    "frameType" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "imageUrl" TEXT,
    "thumbnailUrl" TEXT,
    "prompt" TEXT NOT NULL,
    "caption" TEXT,
    "visualNotes" TEXT,
    "status" TEXT NOT NULL,
    "isSelected" BOOLEAN NOT NULL DEFAULT false,
    "selectedAt" TIMESTAMP(3),
    "provider" TEXT,
    "modelName" TEXT,
    "generationParamsJson" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dream_keyframes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dream_videos" (
    "id" TEXT NOT NULL,
    "dreamRecordId" TEXT NOT NULL,
    "videoUrl" TEXT,
    "thumbnailUrl" TEXT,
    "status" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "modelName" TEXT,
    "durationSeconds" INTEGER,
    "aspectRatio" TEXT,
    "resolution" TEXT,
    "prompt" TEXT NOT NULL,
    "selectedKeyframeIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "providerGenerationId" TEXT,
    "generationParamsJson" JSONB NOT NULL DEFAULT '{}',
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dream_videos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dream_jobs" (
    "id" TEXT NOT NULL,
    "dreamRecordId" TEXT NOT NULL,
    "parentJobId" TEXT,
    "jobType" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "attempt" INTEGER NOT NULL DEFAULT 0,
    "maxAttempts" INTEGER NOT NULL DEFAULT 1,
    "idempotencyKey" TEXT NOT NULL,
    "inputJson" JSONB NOT NULL DEFAULT '{}',
    "outputJson" JSONB,
    "validationJson" JSONB,
    "provider" TEXT,
    "modelName" TEXT,
    "providerRequestId" TEXT,
    "estimatedCostCents" INTEGER,
    "actualCostCents" INTEGER,
    "errorCode" TEXT,
    "errorMessage" TEXT,
    "startedAt" TIMESTAMP(3),
    "finishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dream_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dream_events" (
    "id" TEXT NOT NULL,
    "dreamRecordId" TEXT NOT NULL,
    "userId" TEXT,
    "eventType" TEXT NOT NULL,
    "eventPayloadJson" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dream_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "dream_records_userId_createdAt_idx" ON "dream_records"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "dream_records_status_idx" ON "dream_records"("status");

-- CreateIndex
CREATE INDEX "dream_records_deletedAt_idx" ON "dream_records"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "dream_structures_dreamRecordId_key" ON "dream_structures"("dreamRecordId");

-- CreateIndex
CREATE INDEX "dream_keyframes_dreamRecordId_idx" ON "dream_keyframes"("dreamRecordId");

-- CreateIndex
CREATE INDEX "dream_keyframes_dreamRecordId_frameType_isSelected_idx" ON "dream_keyframes"("dreamRecordId", "frameType", "isSelected");

-- CreateIndex
CREATE INDEX "dream_videos_dreamRecordId_idx" ON "dream_videos"("dreamRecordId");

-- CreateIndex
CREATE INDEX "dream_videos_status_idx" ON "dream_videos"("status");

-- CreateIndex
CREATE UNIQUE INDEX "dream_jobs_idempotencyKey_key" ON "dream_jobs"("idempotencyKey");

-- CreateIndex
CREATE INDEX "dream_jobs_dreamRecordId_createdAt_idx" ON "dream_jobs"("dreamRecordId", "createdAt");

-- CreateIndex
CREATE INDEX "dream_jobs_status_jobType_idx" ON "dream_jobs"("status", "jobType");

-- CreateIndex
CREATE INDEX "dream_events_dreamRecordId_createdAt_idx" ON "dream_events"("dreamRecordId", "createdAt");

-- AddForeignKey
ALTER TABLE "dream_structures" ADD CONSTRAINT "dream_structures_dreamRecordId_fkey" FOREIGN KEY ("dreamRecordId") REFERENCES "dream_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dream_keyframes" ADD CONSTRAINT "dream_keyframes_dreamRecordId_fkey" FOREIGN KEY ("dreamRecordId") REFERENCES "dream_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dream_videos" ADD CONSTRAINT "dream_videos_dreamRecordId_fkey" FOREIGN KEY ("dreamRecordId") REFERENCES "dream_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dream_jobs" ADD CONSTRAINT "dream_jobs_dreamRecordId_fkey" FOREIGN KEY ("dreamRecordId") REFERENCES "dream_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dream_jobs" ADD CONSTRAINT "dream_jobs_parentJobId_fkey" FOREIGN KEY ("parentJobId") REFERENCES "dream_jobs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dream_events" ADD CONSTRAINT "dream_events_dreamRecordId_fkey" FOREIGN KEY ("dreamRecordId") REFERENCES "dream_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;
