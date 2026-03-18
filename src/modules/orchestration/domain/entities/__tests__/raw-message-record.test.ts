import { describe, it, expect } from "vitest";
import { RawMessageRecord } from "../raw-message-record";
import { RAW_MESSAGE_RECEIVED_EVENT } from "../../events/raw-message-received.event";
import { RAW_MESSAGE_STATUS_CHANGED_EVENT } from "../../events/raw-message-status-changed.event";

const makeInput = () => ({
  content: "test message",
  source: { channel: "api" as const, actorId: "user-1" },
  receivedAt: new Date("2026-01-15T10:00:00Z"),
  metadata: {},
});

describe("RawMessageRecord", () => {
  it("creates with received status and emits received event", () => {
    const record = RawMessageRecord.receive(makeInput());

    expect(record.processingStatus).toBe("received");
    expect(record.content).toBe("test message");

    const events = record.pullDomainEvents();
    expect(events).toHaveLength(1);
    expect(events[0].eventName).toBe(RAW_MESSAGE_RECEIVED_EVENT);
  });

  it("transitions received -> parsed", () => {
    const record = RawMessageRecord.receive(makeInput());
    record.pullDomainEvents();

    record.markParsed();
    expect(record.processingStatus).toBe("parsed");

    const events = record.pullDomainEvents();
    expect(events).toHaveLength(1);
    expect(events[0].eventName).toBe(RAW_MESSAGE_STATUS_CHANGED_EVENT);
    expect((events[0].payload as { previousStatus: string }).previousStatus).toBe("received");
    expect((events[0].payload as { nextStatus: string }).nextStatus).toBe("parsed");
  });

  it("transitions parsed -> dispatched", () => {
    const record = RawMessageRecord.receive(makeInput());
    record.pullDomainEvents();

    record.markParsed();
    record.pullDomainEvents();

    record.markDispatched();
    expect(record.processingStatus).toBe("dispatched");

    const events = record.pullDomainEvents();
    expect(events).toHaveLength(1);
    expect((events[0].payload as { previousStatus: string }).previousStatus).toBe("parsed");
    expect((events[0].payload as { nextStatus: string }).nextStatus).toBe("dispatched");
  });

  it("transitions received -> failed with reason", () => {
    const record = RawMessageRecord.receive(makeInput());
    record.pullDomainEvents();

    record.markFailed("parse error");
    expect(record.processingStatus).toBe("failed");

    const events = record.pullDomainEvents();
    expect(events).toHaveLength(1);
    expect((events[0].payload as { reason: string }).reason).toBe("parse error");
  });

  it("pullDomainEvents clears events", () => {
    const record = RawMessageRecord.receive(makeInput());

    const first = record.pullDomainEvents();
    expect(first).toHaveLength(1);

    const second = record.pullDomainEvents();
    expect(second).toHaveLength(0);
  });

  it("toPrimitives returns expected shape", () => {
    const record = RawMessageRecord.receive(makeInput());
    const primitives = record.toPrimitives();

    expect(primitives.id).toBe(record.id);
    expect(primitives.content).toBe("test message");
    expect(primitives.channel).toBe("api");
    expect(primitives.actorId).toBe("user-1");
    expect(primitives.processingStatus).toBe("received");
  });
});
