import { AggregateRoot } from "../../../../shared/domain/aggregate-root";
import { createDomainEvent } from "../../../../shared/domain/create-domain-event";
import { createId } from "../../../../shared/utils/create-id";
import {
  INBOX_ITEM_CAPTURED_EVENT,
  type InboxItemCapturedPayload,
} from "../events/inbox-item-captured.event";

export type InboxItemPriority = "low" | "medium" | "high";
export type InboxItemStatus = "open" | "archived";

export interface InboxItemProps {
  id: string;
  title: string;
  body?: string;
  priority: InboxItemPriority;
  status: InboxItemStatus;
  sourceRawMessageId?: string;
  sourceParseId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CaptureInboxItemParams {
  id?: string;
  title: string;
  body?: string;
  priority: InboxItemPriority;
  sourceRawMessageId?: string;
  sourceParseId?: string;
  createdAt?: Date;
}

export class InboxItem extends AggregateRoot<InboxItemProps> {
  private constructor(props: InboxItemProps) {
    super(props);
  }

  public static capture(params: CaptureInboxItemParams): InboxItem {
    const timestamp = params.createdAt ?? new Date();
    const inboxItem = new InboxItem({
      id: params.id ?? createId(),
      title: params.title,
      body: params.body,
      priority: params.priority,
      status: "open",
      sourceRawMessageId: params.sourceRawMessageId,
      sourceParseId: params.sourceParseId,
      createdAt: timestamp,
      updatedAt: timestamp,
    });

    const payload: InboxItemCapturedPayload = {
      inboxItemId: inboxItem.id,
      title: inboxItem.props.title,
      priority: inboxItem.props.priority,
      sourceRawMessageId: inboxItem.props.sourceRawMessageId,
      sourceParseId: inboxItem.props.sourceParseId,
    };

    inboxItem.record(
      createDomainEvent({
        aggregateId: inboxItem.id,
        aggregateName: "InboxItem",
        eventName: INBOX_ITEM_CAPTURED_EVENT,
        payload,
        occurredAt: timestamp,
      }),
    );

    return inboxItem;
  }

  public static rehydrate(props: InboxItemProps): InboxItem {
    return new InboxItem(props);
  }

  get title(): string {
    return this.props.title;
  }

  get body(): string | undefined {
    return this.props.body;
  }

  get priority(): InboxItemPriority {
    return this.props.priority;
  }

  get status(): InboxItemStatus {
    return this.props.status;
  }

  get sourceRawMessageId(): string | undefined {
    return this.props.sourceRawMessageId;
  }

  get sourceParseId(): string | undefined {
    return this.props.sourceParseId;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  public toPrimitives(): InboxItemProps {
    return { ...this.props };
  }
}
