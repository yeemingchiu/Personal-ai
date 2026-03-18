import type { PrismaClient } from "@prisma/client";
import type { TransactionContext } from "../../../../shared/application/transaction-context";
import type { DbClient } from "../../../../shared/infrastructure/persistence/prisma/client";
import type { LifeOpsItemRepository } from "../../application/ports/life-ops-item.repository";
import { LifeOpsItem } from "../../domain/entities/life-ops-item";

export class PrismaLifeOpsItemRepository implements LifeOpsItemRepository {
  public constructor(private readonly prisma: PrismaClient) {}

  public async save(item: LifeOpsItem, tx?: TransactionContext): Promise<void> {
    const data = item.toPrimitives();
    const client = (tx as DbClient | undefined) ?? this.prisma;

    await client.lifeOpsItem.upsert({
      where: { id: data.id },
      create: {
        id: data.id,
        title: data.title,
        detail: data.detail,
        area: data.area,
        status: data.status,
        dueAt: data.dueAt,
        sourceRawMessageId: data.sourceRawMessageId,
        sourceParseId: data.sourceParseId,
        createdAt: data.createdAt,
      },
      update: {
        title: data.title,
        detail: data.detail,
        area: data.area,
        status: data.status,
        dueAt: data.dueAt,
        sourceRawMessageId: data.sourceRawMessageId,
        sourceParseId: data.sourceParseId,
        updatedAt: data.updatedAt,
      },
    });
  }

  public async listLatest(limit: number, offset: number): Promise<readonly LifeOpsItem[]> {
    const records = await this.prisma.lifeOpsItem.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    });

    return records.map((record) =>
      LifeOpsItem.rehydrate({
        id: record.id,
        title: record.title,
        detail: record.detail ?? undefined,
        area: record.area ?? undefined,
        status: record.status as "open" | "scheduled" | "done",
        dueAt: record.dueAt ?? undefined,
        sourceRawMessageId: record.sourceRawMessageId ?? undefined,
        sourceParseId: record.sourceParseId ?? undefined,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      }),
    );
  }
}
