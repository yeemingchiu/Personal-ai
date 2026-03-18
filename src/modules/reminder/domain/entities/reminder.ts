import { AggregateRoot } from "../../../../shared/domain/aggregate-root";
import { createDomainEvent } from "../../../../shared/domain/create-domain-event";
import { createId } from "../../../../shared/utils/create-id";
import {
  REMINDER_SCHEDULED_EVENT,
  type ReminderScheduledPayload,
} from "../events/reminder-scheduled.event";

export type ReminderStatus = "pending" | "completed" | "canceled";

export interface ReminderProps {
  id: string;
  title: string;
  note?: string;
  remindAt: Date;
  status: ReminderStatus;
  completedAt?: Date;
  sourceRawMessageId?: string;
  sourceParseId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ScheduleReminderParams {
  id?: string;
  title: string;
  note?: string;
  remindAt: Date;
  sourceRawMessageId?: string;
  sourceParseId?: string;
  createdAt?: Date;
}

export class Reminder extends AggregateRoot<ReminderProps> {
  private constructor(props: ReminderProps) {
    super(props);
  }

  public static schedule(params: ScheduleReminderParams): Reminder {
    const timestamp = params.createdAt ?? new Date();
    const reminder = new Reminder({
      id: params.id ?? createId(),
      title: params.title,
      note: params.note,
      remindAt: params.remindAt,
      status: "pending",
      completedAt: undefined,
      sourceRawMessageId: params.sourceRawMessageId,
      sourceParseId: params.sourceParseId,
      createdAt: timestamp,
      updatedAt: timestamp,
    });

    const payload: ReminderScheduledPayload = {
      reminderId: reminder.id,
      title: reminder.props.title,
      remindAt: reminder.props.remindAt.toISOString(),
      sourceRawMessageId: reminder.props.sourceRawMessageId,
      sourceParseId: reminder.props.sourceParseId,
    };

    reminder.record(
      createDomainEvent({
        aggregateId: reminder.id,
        aggregateName: "Reminder",
        eventName: REMINDER_SCHEDULED_EVENT,
        payload,
        occurredAt: timestamp,
      }),
    );

    return reminder;
  }

  public static rehydrate(props: ReminderProps): Reminder {
    return new Reminder(props);
  }

  get title(): string {
    return this.props.title;
  }

  get note(): string | undefined {
    return this.props.note;
  }

  get remindAt(): Date {
    return this.props.remindAt;
  }

  get status(): ReminderStatus {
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

  public toPrimitives(): ReminderProps {
    return { ...this.props };
  }
}
