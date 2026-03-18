import type { PrismaClient } from "@prisma/client";
import type { TransactionContext } from "../../../../shared/application/transaction-context";
import type { DbClient } from "../../../../shared/infrastructure/persistence/prisma/client";
import type { WorkItemRepository } from "../../application/ports/work-item.repository";
import { WorkItem } from "../../domain/entities/work-item";

export class PrismaWorkItemRepository implements WorkItemRepository {
  public constructor(private readonly prisma: PrismaClient) {}

  public async save(item: WorkItem, tx?: TransactionContext): Promise<void> {
    const data = item.toPrimitives();
    const client = (tx as DbClient | undefined) ?? this.prisma;

    await client.workItem.upsert({
      where: { id: data.id },
      create: {
        id: data.id,
        title: data.title,
        detail: data.detail,
        status: data.status,
        dueAt: data.dueAt,
        sourceRawMessageId: data.sourceRawMessageId,
        sourceParseId: data.sourceParseId,
        createdAt: data.createdAt,
      },
      update: {
        title: data.title,
        detail: data.detail,
        status: data.status,
        dueAt: data.dueAt,
        sourceRawMessageId: data.sourceRawMessageId,
        sourceParseId: data.sourceParseId,
        updatedAt: data.updatedAt,
      },
    });
  }

  public async listLatest(limit: number, offset: number): Promise<readonly WorkItem[]> {
    const records = await this.prisma.workItem.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    });

    return records.map((record) =>
      WorkItem.rehydrate({
        id: record.id,
        title: record.title,
        detail: record.detail ?? undefined,
        status: record.status as "open" | "in_progress" | "done",
        dueAt: record.dueAt ?? undefined,
        sourceRawMessageId: record.sourceRawMessageId ?? undefined,
        sourceParseId: record.sourceParseId ?? undefined,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      }),
    );
  }
}
