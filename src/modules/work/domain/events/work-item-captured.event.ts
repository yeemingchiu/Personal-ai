export const WORK_ITEM_CAPTURED_EVENT = "work.item.captured";

export interface WorkItemCapturedPayload {
  workItemId: string;
  title: string;
  dueAt?: string;
  sourceRawMessageId?: string;
  sourceParseId?: string;
}
