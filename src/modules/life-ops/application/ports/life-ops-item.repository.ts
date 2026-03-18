import type { TransactionContext } from "../../../../shared/application/transaction-context";
import type { LifeOpsItem } from "../../domain/entities/life-ops-item";

export interface LifeOpsItemRepository {
  save(item: LifeOpsItem, tx?: TransactionContext): Promise<void>;
  listLatest(limit: number, offset: number): Promise<readonly LifeOpsItem[]>;
}
