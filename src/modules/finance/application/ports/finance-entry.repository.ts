import type { TransactionContext } from "../../../../shared/application/transaction-context";
import type { FinanceEntry } from "../../domain/entities/finance-entry";

export interface FinanceEntryRepository {
  save(entry: FinanceEntry, tx?: TransactionContext): Promise<void>;
  listLatest(limit: number, offset: number): Promise<readonly FinanceEntry[]>;
}
