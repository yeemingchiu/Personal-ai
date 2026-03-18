import type { TransactionContext } from "../../../../shared/application/transaction-context";
import type { Reminder } from "../../domain/entities/reminder";

export interface ReminderRepository {
  save(reminder: Reminder, tx?: TransactionContext): Promise<void>;
  listUpcoming(limit: number, offset: number): Promise<readonly Reminder[]>;
}
