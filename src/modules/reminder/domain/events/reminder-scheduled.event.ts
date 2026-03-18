export const REMINDER_SCHEDULED_EVENT = "reminder.scheduled";

export interface ReminderScheduledPayload {
  reminderId: string;
  title: string;
  remindAt: string;
  sourceRawMessageId?: string;
  sourceParseId?: string;
}
