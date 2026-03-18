import type { PrismaClient } from "@prisma/client";
import type { TransactionContext } from "../../../../shared/application/transaction-context";
import type { DbClient } from "../../../../shared/infrastructure/persistence/prisma/client";
import type { RawMessageRepository } from "../../application/ports/raw-message.repository";
import { RawMessageRecord } from "../../domain/entities/raw-message-record";

export class PrismaRawMessageRepository implements RawMessageRepository {
  public constructor(private readonly prisma: PrismaClient) {}

  public async save(record: RawMessageRecord, tx?: TransactionContext): Promise<void> {
    const data = record.toPrimitives();
    const client = (tx as DbClient | undefined) ?? this.prisma;

    await client.rawMessageRecord.upsert({
      where: { id: data.id },
      create: {
        id: data.id,
        content: data.content,
        channel: data.channel,
        actorId: data.actorId,
        correlationId: data.correlationId,
        metadataJson: JSON.stringify(data.metadata),
        processingStatus: data.processingStatus,
        receivedAt: data.receivedAt,
        createdAt: data.createdAt,
      },
      update: {
        content: data.content,
        channel: data.channel,
        actorId: data.actorId,
        correlationId: data.correlationId,
        metadataJson: JSON.stringify(data.metadata),
        processingStatus: data.processingStatus,
        receivedAt: data.receivedAt,
        updatedAt: data.updatedAt,
      },
    });
  }
}
