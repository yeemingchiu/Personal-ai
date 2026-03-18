import type { PrismaClient } from "@prisma/client";
import type { TransactionContext } from "../../../../shared/application/transaction-context";
import type { DbClient } from "../../../../shared/infrastructure/persistence/prisma/client";
import type { FinanceEntryRepository } from "../../application/ports/finance-entry.repository";
import { FinanceEntry } from "../../domain/entities/finance-entry";

export class PrismaFinanceEntryRepository implements FinanceEntryRepository {
  public constructor(private readonly prisma: PrismaClient) {}

  public async save(entry: FinanceEntry, tx?: TransactionContext): Promise<void> {
    const data = entry.toPrimitives();
    const client = (tx as DbClient | undefined) ?? this.prisma;

    await client.financeEntry.upsert({
      where: { id: data.id },
      create: {
        id: data.id,
        amountMinor: data.amountMinor,
        currency: data.currency,
        direction: data.direction,
        category: data.category,
        note: data.note,
        happenedAt: data.happenedAt,
        sourceRawMessageId: data.sourceRawMessageId,
        sourceParseId: data.sourceParseId,
        createdAt: data.createdAt,
      },
      update: {
        amountMinor: data.amountMinor,
        currency: data.currency,
        direction: data.direction,
        category: data.category,
        note: data.note,
        happenedAt: data.happenedAt,
        sourceRawMessageId: data.sourceRawMessageId,
        sourceParseId: data.sourceParseId,
        updatedAt: data.updatedAt,
      },
    });
  }

  public async listLatest(limit: number, offset: number): Promise<readonly FinanceEntry[]> {
    const records = await this.prisma.financeEntry.findMany({
      orderBy: { happenedAt: "desc" },
      take: limit,
      skip: offset,
    });

    return records.map((record) =>
      FinanceEntry.rehydrate({
        id: record.id,
        amountMinor: record.amountMinor,
        currency: record.currency,
        direction: record.direction as "expense" | "income" | "transfer",
        category: record.category ?? undefined,
        note: record.note ?? undefined,
        happenedAt: record.happenedAt,
        sourceRawMessageId: record.sourceRawMessageId ?? undefined,
        sourceParseId: record.sourceParseId ?? undefined,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      }),
    );
  }
}
