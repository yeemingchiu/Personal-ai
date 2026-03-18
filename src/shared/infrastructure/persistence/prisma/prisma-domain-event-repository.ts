import type { PrismaClient } from "@prisma/client";
import type { TransactionContext } from "../../../application/transaction-context";
import type { DomainEventRepository } from "../../../application/domain-event-repository";
import type { DomainEvent } from "../../../domain/domain-event";
import type { DbClient } from "./client";

export class PrismaDomainEventRepository implements DomainEventRepository {
  public constructor(private readonly prisma: PrismaClient) {}

  public async append(events: readonly DomainEvent[], tx?: TransactionContext): Promise<void> {
    if (events.length === 0) {
      return;
    }

    const client = (tx as DbClient | undefined) ?? this.prisma;

    await client.domainEventRecord.createMany({
      data: events.map((event) => ({
        id: event.id,
        aggregateId: event.aggregateId,
        aggregateName: event.aggregateName,
        eventName: event.eventName,
        payloadJson: JSON.stringify(event.payload),
        occurredAt: event.occurredAt,
      })),
    });
  }
}
