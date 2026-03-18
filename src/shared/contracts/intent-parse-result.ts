import { z } from "zod";

export const DateTimeStringSchema = z.string().datetime({ offset: true });

export const CommandTraceSchema = z.object({
  rawMessageId: z.string().uuid(),
  parseResultId: z.string().uuid(),
});

export const CaptureInboxItemCommandSchema = z.object({
  type: z.literal("capture_inbox_item"),
  context: z.literal("inbox"),
  payload: z.object({
    title: z.string().trim().min(1).max(200),
    body: z.string().trim().min(1).optional(),
    priority: z.enum(["low", "medium", "high"]).default("medium"),
    trace: CommandTraceSchema.optional(),
  }),
});

export const RecordFinanceEntryCommandSchema = z.object({
  type: z.literal("record_finance_entry"),
  context: z.literal("finance"),
  payload: z.object({
    amountMinor: z.number().int(),
    currency: z.string().trim().length(3),
    direction: z.enum(["expense", "income", "transfer"]),
    category: z.string().trim().min(1).optional(),
    note: z.string().trim().min(1).optional(),
    happenedAt: DateTimeStringSchema.optional(),
    trace: CommandTraceSchema.optional(),
  }),
});

export const CaptureWorkItemCommandSchema = z.object({
  type: z.literal("capture_work_item"),
  context: z.literal("work"),
  payload: z.object({
    title: z.string().trim().min(1).max(200),
    detail: z.string().trim().min(1).optional(),
    dueAt: DateTimeStringSchema.optional(),
    trace: CommandTraceSchema.optional(),
  }),
});

export const CaptureLifeOpsItemCommandSchema = z.object({
  type: z.literal("capture_life_ops_item"),
  context: z.literal("life-ops"),
  payload: z.object({
    title: z.string().trim().min(1).max(200),
    detail: z.string().trim().min(1).optional(),
    area: z.string().trim().min(1).optional(),
    dueAt: DateTimeStringSchema.optional(),
    trace: CommandTraceSchema.optional(),
  }),
});

export const ScheduleReminderCommandSchema = z.object({
  type: z.literal("schedule_reminder"),
  context: z.literal("reminder"),
  payload: z.object({
    title: z.string().trim().min(1).max(200),
    note: z.string().trim().min(1).optional(),
    remindAt: DateTimeStringSchema,
    trace: CommandTraceSchema.optional(),
  }),
});

export const DomainCommandSchema = z.discriminatedUnion("type", [
  CaptureInboxItemCommandSchema,
  RecordFinanceEntryCommandSchema,
  CaptureWorkItemCommandSchema,
  CaptureLifeOpsItemCommandSchema,
  ScheduleReminderCommandSchema,
]);

export const IntentParseResultSchema = z.object({
  parserName: z.string().trim().min(1),
  parserVersion: z.string().trim().min(1),
  intentName: z.string().trim().min(1),
  confidence: z.number().min(0).max(1),
  summary: z.string().trim().min(1).optional(),
  commands: z.array(DomainCommandSchema),
  notes: z.array(z.string()).default([]),
});

export type CommandTrace = z.infer<typeof CommandTraceSchema>;
export type DomainCommand = z.infer<typeof DomainCommandSchema>;
export type CaptureInboxItemCommand = z.infer<typeof CaptureInboxItemCommandSchema>;
export type RecordFinanceEntryCommand = z.infer<typeof RecordFinanceEntryCommandSchema>;
export type CaptureWorkItemCommand = z.infer<typeof CaptureWorkItemCommandSchema>;
export type CaptureLifeOpsItemCommand = z.infer<typeof CaptureLifeOpsItemCommandSchema>;
export type ScheduleReminderCommand = z.infer<typeof ScheduleReminderCommandSchema>;
export type IntentParseResult = z.infer<typeof IntentParseResultSchema>;
