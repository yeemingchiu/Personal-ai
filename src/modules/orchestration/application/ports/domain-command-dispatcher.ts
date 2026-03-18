import type { DomainCommand } from "../../../../shared/contracts/intent-parse-result";
import type { DomainEvent } from "../../../../shared/domain/domain-event";
import type { TransactionContext } from "../../../../shared/application/transaction-context";

export interface DomainCommandDispatcher {
  dispatch(command: DomainCommand, tx?: TransactionContext): Promise<DomainEvent[]>;
}
