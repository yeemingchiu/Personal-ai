export const LIFE_OPS_ITEM_CAPTURED_EVENT = "life_ops.item.captured";

export interface LifeOpsItemCapturedPayload {
  lifeOpsItemId: string;
  title: string;
  area?: string;
  dueAt?: string;
  sourceRawMessageId?: string;
  sourceParseId?: string;
}
