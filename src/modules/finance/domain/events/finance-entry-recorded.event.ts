export const FINANCE_ENTRY_RECORDED_EVENT = "finance.entry.recorded";

export interface FinanceEntryRecordedPayload {
  financeEntryId: string;
  amountMinor: number;
  currency: string;
  direction: "expense" | "income" | "transfer";
  sourceRawMessageId?: string;
  sourceParseId?: string;
}
