import type { TransactionContext } from "../../../../shared/application/transaction-context";
import type { RawMessageRecord } from "../../domain/entities/raw-message-record";

export interface RawMessageRepository {
  save(record: RawMessageRecord, tx?: TransactionContext): Promise<void>;
}
