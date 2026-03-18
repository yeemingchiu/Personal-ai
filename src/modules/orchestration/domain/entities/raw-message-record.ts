import type { RawMessageChannel, RawMessageInput } from "../../../../shared/contracts/raw-message";
import { AggregateRoot } from "../../../../shared/domain/aggregate-root";
import { createDomainEvent } from "../../../../shared/domain/create-domain-event";
import { createId } from "../../../../shared/utils/create-id";
import {
  RAW_MESSAGE_RECEIVED_EVENT,
  type RawMessageReceivedPayload,
} from "../events/raw-message-received.event";
import {
  RAW_MESSAGE_STATUS_CHANGED_EVENT,
  type RawMessageStatusChangedPayload,
} from "../events/raw-message-status-changed.event";

export type RawMessageProcessingStatus = "received" | "parsed" | "dispatched" | "failed";

export interface RawMessageRecordProps {
  id: string;
  content: string;
  channel: RawMessageChannel;
  actorId: string;
  correlationId?: string;
  metadata: Record<string, unknown>;
  processingStatus: RawMessageProcessingStatus;
  receivedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class RawMessageRecord extends AggregateRoot<RawMessageRecordProps> {
  private constructor(props: RawMessageRecordProps) {
    super(props);
  }

  public static receive(input: RawMessageInput): RawMessageRecord {
    const receivedAt = input.receivedAt ?? new Date();
    const rawMessage = new RawMessageRecord({
      id: input.id ?? createId(),
      content: input.content,
      channel: input.source.channel,
      actorId: input.source.actorId,
      correlationId: input.source.correlationId,
      metadata: input.metadata,
      processingStatus: "received",
      receivedAt,
      createdAt: receivedAt,
      updatedAt: receivedAt,
    });

    const payload: RawMessageReceivedPayload = {
      rawMessageId: rawMessage.id,
      channel: rawMessage.props.channel,
      actorId: rawMessage.props.actorId,
      correlationId: rawMessage.props.correlationId,
    };

    rawMessage.record(
      createDomainEvent({
        aggregateId: rawMessage.id,
        aggregateName: "RawMessageRecord",
        eventName: RAW_MESSAGE_RECEIVED_EVENT,
        payload,
        occurredAt: receivedAt,
      }),
    );

    return rawMessage;
  }

  public static rehydrate(props: RawMessageRecordProps): RawMessageRecord {
    return new RawMessageRecord(props);
  }

  get content(): string {
    return this.props.content;
  }

  get metadata(): Record<string, unknown> {
    return this.props.metadata;
  }

  get processingStatus(): RawMessageProcessingStatus {
    return this.props.processingStatus;
  }

  public markParsed(): void {
    this.changeStatus("parsed");
  }

  public markDispatched(): void {
    this.changeStatus("dispatched");
  }

  public markFailed(reason: string): void {
    this.changeStatus("failed", reason);
  }

  private changeStatus(nextStatus: RawMessageProcessingStatus, reason?: string): void {
    const previousStatus = this.props.processingStatus;
    this.props.processingStatus = nextStatus;
    this.props.updatedAt = new Date();

    const payload: RawMessageStatusChangedPayload = {
      rawMessageId: this.id,
      previousStatus,
      nextStatus,
      reason,
    };

    this.record(
      createDomainEvent({
        aggregateId: this.id,
        aggregateName: "RawMessageRecord",
        eventName: RAW_MESSAGE_STATUS_CHANGED_EVENT,
        payload,
        occurredAt: this.props.updatedAt,
      }),
    );
  }

  public toPrimitives(): RawMessageRecordProps {
    return {
      ...this.props,
      metadata: { ...this.props.metadata },
    };
  }
}
