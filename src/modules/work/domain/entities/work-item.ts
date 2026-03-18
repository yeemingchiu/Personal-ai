import { AggregateRoot } from "../../../../shared/domain/aggregate-root";
import { createDomainEvent } from "../../../../shared/domain/create-domain-event";
import { createId } from "../../../../shared/utils/create-id";
import {
  WORK_ITEM_CAPTURED_EVENT,
  type WorkItemCapturedPayload,
} from "../events/work-item-captured.event";

export type WorkItemStatus = "open" | "in_progress" | "done";

export interface WorkItemProps {
  id: string;
  title: string;
  detail?: string;
  status: WorkItemStatus;
  dueAt?: Date;
  sourceRawMessageId?: string;
  sourceParseId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CaptureWorkItemParams {
  id?: string;
  title: string;
  detail?: string;
  dueAt?: Date;
  sourceRawMessageId?: string;
  sourceParseId?: string;
  createdAt?: Date;
}

export class WorkItem extends AggregateRoot<WorkItemProps> {
  private constructor(props: WorkItemProps) {
    super(props);
  }

  public static capture(params: CaptureWorkItemParams): WorkItem {
    const timestamp = params.createdAt ?? new Date();
    const workItem = new WorkItem({
      id: params.id ?? createId(),
      title: params.title,
      detail: params.detail,
      status: "open",
      dueAt: params.dueAt,
      sourceRawMessageId: params.sourceRawMessageId,
      sourceParseId: params.sourceParseId,
      createdAt: timestamp,
      updatedAt: timestamp,
    });

    const payload: WorkItemCapturedPayload = {
      workItemId: workItem.id,
      title: workItem.props.title,
      dueAt: workItem.props.dueAt?.toISOString(),
      sourceRawMessageId: workItem.props.sourceRawMessageId,
      sourceParseId: workItem.props.sourceParseId,
    };

    workItem.record(
      createDomainEvent({
        aggregateId: workItem.id,
        aggregateName: "WorkItem",
        eventName: WORK_ITEM_CAPTURED_EVENT,
        payload,
        occurredAt: timestamp,
      }),
    );

    return workItem;
  }

  public static rehydrate(props: WorkItemProps): WorkItem {
    return new WorkItem(props);
  }

  get title(): string {
    return this.props.title;
  }

  get detail(): string | undefined {
    return this.props.detail;
  }

  get status(): WorkItemStatus {
    return this.props.status;
  }

  get dueAt(): Date | undefined {
    return this.props.dueAt;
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

  public toPrimitives(): WorkItemProps {
    return { ...this.props };
  }
}
