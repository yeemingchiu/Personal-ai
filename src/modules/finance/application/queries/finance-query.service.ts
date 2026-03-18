import type { FinanceEntryRepository } from "../ports/finance-entry.repository";
import type { FinanceDirection } from "../../domain/entities/finance-entry";

export interface FinanceEntryQueryModel {
  id: string;
  amountMinor: number;
  currency: string;
  direction: FinanceDirection;
  category?: string;
  note?: string;
  happenedAt: string;
  sourceRawMessageId?: string;
  sourceParseId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResult<T> {
  items: readonly T[];
  limit: number;
  offset: number;
}

export class FinanceQueryService {
  public constructor(private readonly financeEntryRepository: FinanceEntryRepository) {}

  public async listLatest(limit = 20, offset = 0): Promise<PaginatedResult<FinanceEntryQueryModel>> {
    const entries = await this.financeEntryRepository.listLatest(limit, offset);

    return {
      items: entries.map((entry) => ({
        id: entry.id,
        amountMinor: entry.amountMinor,
        currency: entry.currency,
        direction: entry.direction,
        category: entry.category,
        note: entry.note,
        happenedAt: entry.happenedAt.toISOString(),
        sourceRawMessageId: entry.sourceRawMessageId,
        sourceParseId: entry.sourceParseId,
        createdAt: entry.createdAt.toISOString(),
        updatedAt: entry.updatedAt.toISOString(),
      })),
      limit,
      offset,
    };
  }
}
