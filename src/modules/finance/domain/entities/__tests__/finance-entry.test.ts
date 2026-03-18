import { describe, it, expect } from "vitest";
import { FinanceEntry } from "../finance-entry";
import { FINANCE_ENTRY_RECORDED_EVENT } from "../../events/finance-entry-recorded.event";

describe("FinanceEntry", () => {
  it("creates an entry via factory method", () => {
    const entry = FinanceEntry.recordEntry({
      amountMinor: 3500,
      currency: "cny",
      direction: "expense",
      category: "food",
      note: "lunch",
      happenedAt: new Date("2026-01-15T12:00:00Z"),
    });

    expect(entry.amountMinor).toBe(3500);
    expect(entry.currency).toBe("CNY");
    expect(entry.direction).toBe("expense");
    expect(entry.category).toBe("food");
    expect(entry.note).toBe("lunch");
  });

  it("uppercases currency", () => {
    const entry = FinanceEntry.recordEntry({
      amountMinor: 1000,
      currency: "usd",
      direction: "income",
      happenedAt: new Date(),
    });

    expect(entry.currency).toBe("USD");
  });

  it("emits finance entry recorded event", () => {
    const entry = FinanceEntry.recordEntry({
      amountMinor: 5000,
      currency: "EUR",
      direction: "transfer",
      happenedAt: new Date(),
      sourceRawMessageId: "msg-1",
      sourceParseId: "parse-1",
    });

    const events = entry.pullDomainEvents();
    expect(events).toHaveLength(1);
    expect(events[0].eventName).toBe(FINANCE_ENTRY_RECORDED_EVENT);
    expect(events[0].aggregateName).toBe("FinanceEntry");

    const payload = events[0].payload as { amountMinor: number; direction: string };
    expect(payload.amountMinor).toBe(5000);
    expect(payload.direction).toBe("transfer");
  });

  it("rehydrate creates entity without events", () => {
    const entry = FinanceEntry.rehydrate({
      id: "test-id",
      amountMinor: 2000,
      currency: "CNY",
      direction: "expense",
      happenedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    expect(entry.id).toBe("test-id");
    expect(entry.pullDomainEvents()).toHaveLength(0);
  });

  it("toPrimitives returns expected shape", () => {
    const happenedAt = new Date("2026-01-15T12:00:00Z");
    const entry = FinanceEntry.recordEntry({
      amountMinor: 1500,
      currency: "CNY",
      direction: "expense",
      category: "transport",
      note: "taxi",
      happenedAt,
    });

    const primitives = entry.toPrimitives();
    expect(primitives.amountMinor).toBe(1500);
    expect(primitives.currency).toBe("CNY");
    expect(primitives.happenedAt).toBe(happenedAt);
  });
});
