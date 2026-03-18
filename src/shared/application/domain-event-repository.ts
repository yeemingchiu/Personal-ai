import type { DomainEvent } from "../domain/domain-event";
import type { TransactionContext } from "./transaction-context";

export interface DomainEventRepository {
  append(events: readonly DomainEvent[], tx?: TransactionContext): Promise<void>;
}
