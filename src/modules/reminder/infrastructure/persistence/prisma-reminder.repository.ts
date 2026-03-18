import type { PrismaClient } from "@prisma/client";
import type { TransactionContext } from "../../../../shared/application/transaction-context";
import type { DbClient } from "../../../../shared/infrastructure/persistence/prisma/client";
import type { ReminderRepository } from "../../application/ports/reminder.repository";
import { Reminder } from "../../domain/entities/reminder";

export class PrismaReminderRepository implements ReminderRepository {
  public constructor(private readonly prisma: PrismaClient) {}

  public async save(reminder: Reminder, tx?: TransactionContext): Promise<void> {
    const data = reminder.toPrimitives();
    const client = (tx as DbClient | undefined) ?? this.prisma;

    await client.reminder.upsert({
      where: { id: data.id },
      create: {
        id: data.id,
        title: data.title,
        note: data.note,
        remindAt: data.remindAt,
        status: data.status,
        completedAt: data.completedAt,
        sourceRawMessageId: data.sourceRawMessageId,
        sourceParseId: data.sourceParseId,
        createdAt: data.createdAt,
      },
      update: {
        title: data.title,
        note: data.note,
        remindAt: data.remindAt,
        status: data.status,
        completedAt: data.completedAt,
        sourceRawMessageId: data.sourceRawMessageId,
        sourceParseId: data.sourceParseId,
        updatedAt: data.updatedAt,
      },
    });
  }

  public async listUpcoming(limit: number, offset: number): Promise<readonly Reminder[]> {
    const records = await this.prisma.reminder.findMany({
      orderBy: { remindAt: "asc" },
      take: limit,
      skip: offset,
    });

    return records.map((record) =>
      Reminder.rehydrate({
        id: record.id,
        title: record.title,
        note: record.note ?? undefined,
        remindAt: record.remindAt,
        status: record.status as "pending" | "completed" | "canceled",
        completedAt: record.completedAt ?? undefined,
        sourceRawMessageId: record.sourceRawMessageId ?? undefined,
        sourceParseId: record.sourceParseId ?? undefined,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      }),
    );
  }
}
