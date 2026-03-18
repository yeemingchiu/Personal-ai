import type { ApplicationResult } from "../../../../shared/application/application-result";
import type { TransactionContext } from "../../../../shared/application/transaction-context";
import type { RecordFinanceEntryCommand } from "../commands/record-finance-entry.command";
import type { FinanceEntryRepository } from "../ports/finance-entry.repository";
import { FinanceEntry } from "../../domain/entities/finance-entry";

export class FinanceApplicationService {
  public constructor(private readonly financeEntryRepository: FinanceEntryRepository) {}

  public async record(command: RecordFinanceEntryCommand, tx?: TransactionContext): Promise<ApplicationResult<FinanceEntry>> {
    const financeEntry = FinanceEntry.recordEntry({
      amountMinor: command.payload.amountMinor,
      currency: command.payload.currency,
      direction: command.payload.direction,
      category: command.payload.category,
      note: command.payload.note,
      happenedAt: command.payload.happenedAt
        ? new Date(command.payload.happenedAt)
        : new Date(),
      sourceRawMessageId: command.payload.trace?.rawMessageId,
      sourceParseId: command.payload.trace?.parseResultId,
    });

    await this.financeEntryRepository.save(financeEntry, tx);

    return {
      data: financeEntry,
      events: financeEntry.pullDomainEvents(),
    };
  }
}
