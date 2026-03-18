import type { ApplicationResult } from "../../../../shared/application/application-result";
import type { TransactionContext } from "../../../../shared/application/transaction-context";
import type { ScheduleReminderCommand } from "../commands/schedule-reminder.command";
import type { ReminderRepository } from "../ports/reminder.repository";
import { Reminder } from "../../domain/entities/reminder";

export class ReminderApplicationService {
  public constructor(private readonly reminderRepository: ReminderRepository) {}

  public async schedule(command: ScheduleReminderCommand, tx?: TransactionContext): Promise<ApplicationResult<Reminder>> {
    const reminder = Reminder.schedule({
      title: command.payload.title,
      note: command.payload.note,
      remindAt: new Date(command.payload.remindAt),
      sourceRawMessageId: command.payload.trace?.rawMessageId,
      sourceParseId: command.payload.trace?.parseResultId,
    });

    await this.reminderRepository.save(reminder, tx);

    return {
      data: reminder,
      events: reminder.pullDomainEvents(),
    };
  }
}
