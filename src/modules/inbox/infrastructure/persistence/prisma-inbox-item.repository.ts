import type { PrismaClient } from "@prisma/client";
import type { TransactionContext } from "../../../../shared/application/transaction-context";
import type { DbClient } from "../../../../shared/infrastructure/persistence/prisma/client";
import type { InboxItemRepository } from "../../application/ports/inbox-item.repository";
import { InboxItem } from "../../domain/entities/inbox-item";

export class PrismaInboxItemRepository implements InboxItemRepository {
  public constructor(private readonly prisma: PrismaClient) {}

  public async save(item: InboxItem, tx?: TransactionContext): Promise<void> {
    const data = item.toPrimitives();
    const client = (tx as DbClient | undefined) ?? this.prisma;

    await client.inboxItem.upsert({
      where: { id: data.id },
      create: {
        id: data.id,
        title: data.title,
        body: data.body,
        priority: data.priority,
        status: data.status,
        sourceRawMessageId: data.sourceRawMessageId,
        sourceParseId: data.sourceParseId,
        createdAt: data.createdAt,
      },
      update: {
        title: data.title,
        body: data.body,
        priority: data.priority,
        status: data.status,
        sourceRawMessageId: data.sourceRawMessageId,
        sourceParseId: data.sourceParseId,
        updatedAt: data.updatedAt,
      },
    });
  }

  public async listLatest(limit: number, offset: number): Promise<readonly InboxItem[]> {
    const records = await this.prisma.inboxItem.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    });

    return records.map((record) =>
      InboxItem.rehydrate({
        id: record.id,
        title: record.title,
        body: record.body ?? undefined,
        priority: record.priority as "low" | "medium" | "high",
        status: record.status as "open" | "archived",
        sourceRawMessageId: record.sourceRawMessageId ?? undefined,
        sourceParseId: record.sourceParseId ?? undefined,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      }),
    );
  }
}
