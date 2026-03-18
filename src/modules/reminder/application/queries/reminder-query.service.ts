import type { ReminderRepository } from "../ports/reminder.repository";
import type { ReminderStatus } from "../../domain/entities/reminder";

export interface ReminderQueryModel {
  id: string;
  title: string;
  note?: string;
  remindAt: string;
  status: ReminderStatus;
  sourceRawMessageId?: string;
  sourceParseId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResult<T> {
  items: readonly T[];
  limit: number;
  offset: number;
}

export class ReminderQueryService {
  public constructor(private readonly reminderRepository: ReminderRepository) {}

  public async listUpcoming(limit = 20, offset = 0): Promise<PaginatedResult<ReminderQueryModel>> {
    const reminders = await this.reminderRepository.listUpcoming(limit, offset);

    return {
      items: reminders.map((reminder) => ({
        id: reminder.id,
        title: reminder.title,
        note: reminder.note,
        remindAt: reminder.remindAt.toISOString(),
        status: reminder.status,
        sourceRawMessageId: reminder.sourceRawMessageId,
        sourceParseId: reminder.sourceParseId,
        createdAt: reminder.createdAt.toISOString(),
        updatedAt: reminder.updatedAt.toISOString(),
      })),
      limit,
      offset,
    };
  }
}
