-- CreateTable
CREATE TABLE "RawMessageRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "content" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "correlationId" TEXT,
    "metadataJson" TEXT NOT NULL,
    "processingStatus" TEXT NOT NULL,
    "receivedAt" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "IntentParseRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "rawMessageId" TEXT NOT NULL,
    "parserName" TEXT NOT NULL,
    "parserVersion" TEXT NOT NULL,
    "intentName" TEXT NOT NULL,
    "confidence" REAL NOT NULL,
    "summary" TEXT,
    "commandsJson" TEXT NOT NULL,
    "notesJson" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "IntentParseRecord_rawMessageId_fkey" FOREIGN KEY ("rawMessageId") REFERENCES "RawMessageRecord" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DomainEventRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "aggregateName" TEXT NOT NULL,
    "aggregateId" TEXT NOT NULL,
    "eventName" TEXT NOT NULL,
    "payloadJson" TEXT NOT NULL,
    "occurredAt" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "InboxItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "body" TEXT,
    "priority" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "sourceRawMessageId" TEXT,
    "sourceParseId" TEXT,
    "createdAt" DATETIME NOT NULL,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "FinanceEntry" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "amountMinor" INTEGER NOT NULL,
    "currency" TEXT NOT NULL,
    "direction" TEXT NOT NULL,
    "category" TEXT,
    "note" TEXT,
    "happenedAt" DATETIME NOT NULL,
    "sourceRawMessageId" TEXT,
    "sourceParseId" TEXT,
    "createdAt" DATETIME NOT NULL,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "WorkItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "detail" TEXT,
    "status" TEXT NOT NULL,
    "dueAt" DATETIME,
    "sourceRawMessageId" TEXT,
    "sourceParseId" TEXT,
    "createdAt" DATETIME NOT NULL,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "LifeOpsItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "detail" TEXT,
    "area" TEXT,
    "status" TEXT NOT NULL,
    "dueAt" DATETIME,
    "sourceRawMessageId" TEXT,
    "sourceParseId" TEXT,
    "createdAt" DATETIME NOT NULL,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Reminder" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "note" TEXT,
    "remindAt" DATETIME NOT NULL,
    "status" TEXT NOT NULL,
    "completedAt" DATETIME,
    "sourceRawMessageId" TEXT,
    "sourceParseId" TEXT,
    "createdAt" DATETIME NOT NULL,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE INDEX "RawMessageRecord_processingStatus_receivedAt_idx" ON "RawMessageRecord"("processingStatus", "receivedAt");

-- CreateIndex
CREATE INDEX "IntentParseRecord_rawMessageId_createdAt_idx" ON "IntentParseRecord"("rawMessageId", "createdAt");

-- CreateIndex
CREATE INDEX "DomainEventRecord_aggregateName_aggregateId_occurredAt_idx" ON "DomainEventRecord"("aggregateName", "aggregateId", "occurredAt");

-- CreateIndex
CREATE INDEX "InboxItem_status_createdAt_idx" ON "InboxItem"("status", "createdAt");

-- CreateIndex
CREATE INDEX "FinanceEntry_direction_happenedAt_idx" ON "FinanceEntry"("direction", "happenedAt");

-- CreateIndex
CREATE INDEX "WorkItem_status_createdAt_idx" ON "WorkItem"("status", "createdAt");

-- CreateIndex
CREATE INDEX "LifeOpsItem_status_createdAt_idx" ON "LifeOpsItem"("status", "createdAt");

-- CreateIndex
CREATE INDEX "Reminder_status_remindAt_idx" ON "Reminder"("status", "remindAt");
