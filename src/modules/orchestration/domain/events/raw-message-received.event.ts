import type { RawMessageChannel } from "../../../../shared/contracts/raw-message";

export const RAW_MESSAGE_RECEIVED_EVENT = "orchestration.raw_message.received";

export interface RawMessageReceivedPayload {
  rawMessageId: string;
  channel: RawMessageChannel;
  actorId: string;
  correlationId?: string;
}
