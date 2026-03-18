export const RAW_MESSAGE_STATUS_CHANGED_EVENT = "orchestration.raw_message.status_changed";

export interface RawMessageStatusChangedPayload {
  rawMessageId: string;
  previousStatus: "received" | "parsed" | "dispatched" | "failed";
  nextStatus: "received" | "parsed" | "dispatched" | "failed";
  reason?: string;
}
