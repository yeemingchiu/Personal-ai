export const INBOX_ITEM_CAPTURED_EVENT = "inbox.item.captured";

export interface InboxItemCapturedPayload {
  inboxItemId: string;
  title: string;
  priority: "low" | "medium" | "high";
  sourceRawMessageId?: string;
  sourceParseId?: string;
}
