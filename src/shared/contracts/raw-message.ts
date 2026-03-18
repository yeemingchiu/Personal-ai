import { z } from "zod";

export const RawMessageChannelSchema = z.enum([
  "api",
  "cli",
  "manual",
  "automation",
  "import",
]);

export const RawMessageInputSchema = z.object({
  id: z.string().uuid().optional(),
  content: z.string().trim().min(1),
  source: z.object({
    channel: RawMessageChannelSchema,
    actorId: z.string().trim().min(1).default("local-user"),
    correlationId: z.string().trim().min(1).optional(),
  }),
  receivedAt: z.coerce.date().optional(),
  metadata: z.record(z.string(), z.unknown()).default({}),
});

export type RawMessageChannel = z.infer<typeof RawMessageChannelSchema>;
export type RawMessageInput = z.infer<typeof RawMessageInputSchema>;
