import type { TransactionContext } from "../../../../shared/application/transaction-context";
import type { InboxItem } from "../../domain/entities/inbox-item";

export interface InboxItemRepository {
  save(item: InboxItem, tx?: TransactionContext): Promise<void>;
  listLatest(limit: number, offset: number): Promise<readonly InboxItem[]>;
}
