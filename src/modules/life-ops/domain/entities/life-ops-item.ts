import { AggregateRoot } from "../../../../shared/domain/aggregate-root";
import { createDomainEvent } from "../../../../shared/domain/create-domain-event";
import { createId } from "../../../../shared/utils/create-id";
import {
  LIFE_OPS_ITEM_CAPTURED_EVENT,
  type LifeOpsItemCapturedPayload,
} from "../events/life-ops-item-captured.event";

export type LifeOpsItemStatus = "open" | "scheduled" | "done";

export interface LifeOpsItemProps {
  id: string;
  title: string;
  detail?: string;
  area?: string;
  status: LifeOpsItemStatus;
  dueAt?: Date;
  sourceRawMessageId?: string;
  sourceParseId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CaptureLifeOpsItemParams {
  id?: string;
  title: string;
  detail?: string;
  area?: string;
  dueAt?: Date;
  sourceRawMessageId?: string;
  sourceParseId?: string;
  createdAt?: Date;
}

export class LifeOpsItem extends AggregateRoot<LifeOpsItemProps> {
  private constructor(props: LifeOpsItemProps) {
    super(props);
  }

  public static capture(params: CaptureLifeOpsItemParams): LifeOpsItem {
    const timestamp = params.createdAt ?? new Date();
    const item = new LifeOpsItem({
      id: params.id ?? createId(),
      title: params.title,
      detail: params.detail,
      area: params.area,
      status: "open",
      dueAt: params.dueAt,
      sourceRawMessageId: params.sourceRawMessageId,
      sourceParseId: params.sourceParseId,
      createdAt: timestamp,
      updatedAt: timestamp,
    });

    const payload: LifeOpsItemCapturedPayload = {
      lifeOpsItemId: item.id,
      title: item.props.title,
      area: item.props.area,
      dueAt: item.props.dueAt?.toISOString(),
      sourceRawMessageId: item.props.sourceRawMessageId,
      sourceParseId: item.props.sourceParseId,
    };

    item.record(
      createDomainEvent({
        aggregateId: item.id,
        aggregateName: "LifeOpsItem",
        eventName: LIFE_OPS_ITEM_CAPTURED_EVENT,
        payload,
        occurredAt: timestamp,
      }),
    );

    return item;
  }

  public static rehydrate(props: LifeOpsItemProps): LifeOpsItem {
    return new LifeOpsItem(props);
  }

  get title(): string {
    return this.props.title;
  }

  get detail(): string | undefined {
    return this.props.detail;
  }

  get area(): string | undefined {
    return this.props.area;
  }

  get status(): LifeOpsItemStatus {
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

  public toPrimitives(): LifeOpsItemProps {
    return { ...this.props };
  }
}
