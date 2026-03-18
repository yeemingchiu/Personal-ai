import type { PrismaClient } from "@prisma/client";
import type { TransactionContext } from "../../../../shared/application/transaction-context";
import type { DbClient } from "../../../../shared/infrastructure/persistence/prisma/client";
import type { IntentParseRecordRepository } from "../../application/ports/intent-parse-record.repository";
import { IntentParseRecord } from "../../domain/entities/intent-parse-record";

export class PrismaIntentParseRecordRepository implements IntentParseRecordRepository {
  public constructor(private readonly prisma: PrismaClient) {}

  public async save(record: IntentParseRecord, tx?: TransactionContext): Promise<void> {
    const data = record.toPrimitives();
    const client = (tx as DbClient | undefined) ?? this.prisma;

    await client.intentParseRecord.upsert({
      where: { id: data.id },
      create: {
        id: data.id,
        rawMessageId: data.rawMessageId,
        parserName: data.parserName,
        parserVersion: data.parserVersion,
        intentName: data.intentName,
        confidence: data.confidence,
        summary: data.summary,
        commandsJson: JSON.stringify(data.commands),
        notesJson: JSON.stringify(data.notes),
        createdAt: data.createdAt,
      },
      update: {
        parserName: data.parserName,
        parserVersion: data.parserVersion,
        intentName: data.intentName,
        confidence: data.confidence,
        summary: data.summary,
        commandsJson: JSON.stringify(data.commands),
        notesJson: JSON.stringify(data.notes),
      },
    });
  }
}
