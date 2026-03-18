import type { TransactionContext } from "../../../../shared/application/transaction-context";
import type { WorkItem } from "../../domain/entities/work-item";

export interface WorkItemRepository {
  save(item: WorkItem, tx?: TransactionContext): Promise<void>;
  listLatest(limit: number, offset: number): Promise<readonly WorkItem[]>;
}
