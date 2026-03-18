import { describe, it, expect } from "vitest";
import { RuleBasedIntentParser } from "../rule-based-intent-parser";
import type { RawMessageInput } from "../../../../../shared/contracts/raw-message";

const makeInput = (content: string, meta: Record<string, unknown> = {}): RawMessageInput => ({
  content,
  source: { channel: "api", actorId: "test-user" },
  receivedAt: new Date("2026-01-15T10:00:00Z"),
  metadata: meta,
});

describe("RuleBasedIntentParser", () => {
  const parser = new RuleBasedIntentParser();

  describe("reminder intent", () => {
    it.each([
      "Remind me to call the dentist",
      "Remember to buy milk",
      "Set a reminder for tomorrow",
      "提醒我明天开会",
      "记得给妈妈打电话",
    ])("recognizes reminder: %s", async (content) => {
      const result = await parser.parse(makeInput(content));
      expect(result.intentName).toBe("schedule_reminder");
      expect(result.commands).toHaveLength(1);
      expect(result.commands[0].type).toBe("schedule_reminder");
    });

    it("uses metadata remindAt when provided", async () => {
      const result = await parser.parse(
        makeInput("Remind me to submit the report", { remindAt: "2026-02-01T09:00:00Z" }),
      );
      expect(result.commands[0].type).toBe("schedule_reminder");
      expect(result.commands[0].payload.remindAt).toBe("2026-02-01T09:00:00.000Z");
      expect(result.notes).toHaveLength(0);
    });

    it("defaults to 24h when no remindAt supplied", async () => {
      const result = await parser.parse(makeInput("Remind me to check email"));
      expect(result.notes.length).toBeGreaterThan(0);
      const remindAt = new Date(result.commands[0].payload.remindAt as string);
      const expected = new Date("2026-01-16T10:00:00Z");
      expect(remindAt.getTime()).toBe(expected.getTime());
    });
  });

  describe("finance intent", () => {
    it("detects expense with amount", async () => {
      const result = await parser.parse(makeInput("花了35元买咖啡"));
      expect(result.intentName).toBe("record_finance_entry");
      expect(result.commands[0].payload.amountMinor).toBe(3500);
      expect(result.commands[0].payload.direction).toBe("expense");
    });

    it("infers CNY for 元", async () => {
      const result = await parser.parse(makeInput("花了100块吃午饭"));
      expect(result.commands[0].payload.currency).toBe("CNY");
    });

    it("infers USD for $", async () => {
      const result = await parser.parse(makeInput("Spent $12.50 on lunch"));
      expect(result.commands[0].payload.currency).toBe("USD");
      expect(result.commands[0].payload.amountMinor).toBe(1250);
    });

    it("detects income direction", async () => {
      const result = await parser.parse(makeInput("收到退款200元"));
      expect(result.commands[0].payload.direction).toBe("income");
    });

    it("detects transfer direction", async () => {
      const result = await parser.parse(makeInput("转账500给朋友"));
      expect(result.commands[0].payload.direction).toBe("transfer");
    });

    it("infers food category", async () => {
      const result = await parser.parse(makeInput("花了25元买咖啡"));
      expect(result.commands[0].payload.category).toBe("food");
    });

    it("infers transport category", async () => {
      const result = await parser.parse(makeInput("Paid $15 for taxi"));
      expect(result.commands[0].payload.category).toBe("transport");
    });
  });

  describe("work intent", () => {
    it.each([
      "Review the PR before standup",
      "Follow up with client about project",
      "今天客户会议要准备材料",
      "提交需求文档",
    ])("recognizes work item: %s", async (content) => {
      const result = await parser.parse(makeInput(content));
      expect(result.intentName).toBe("capture_work_item");
      expect(result.commands[0].type).toBe("capture_work_item");
    });
  });

  describe("life-ops intent", () => {
    it.each([
      "Buy groceries for the week",
      "Schedule doctor appointment",
      "家里需要清洁",
      "续费保险",
    ])("recognizes life-ops item: %s", async (content) => {
      const result = await parser.parse(makeInput(content));
      expect(result.intentName).toBe("capture_life_ops_item");
      expect(result.commands[0].type).toBe("capture_life_ops_item");
    });
  });

  describe("fallback to inbox", () => {
    it("falls back to inbox for unclassified input", async () => {
      const result = await parser.parse(makeInput("一些随意的想法记录"));
      expect(result.intentName).toBe("capture_inbox_item");
      expect(result.commands[0].type).toBe("capture_inbox_item");
      expect(result.confidence).toBeLessThan(0.6);
    });
  });
});
