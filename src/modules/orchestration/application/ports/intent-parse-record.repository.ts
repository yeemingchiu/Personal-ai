import type { TransactionContext } from "../../../../shared/application/transaction-context";
import type { IntentParseRecord } from "../../domain/entities/intent-parse-record";

export interface IntentParseRecordRepository {
  save(record: IntentParseRecord, tx?: TransactionContext): Promise<void>;
}
