import { describe, it, expect, vi, beforeEach } from "vitest";
import type { PrismaClient } from "@prisma/client";
import type { RawMessageRepository } from "../../ports/raw-message.repository";
import type { IntentParseRecordRepository } from "../../ports/intent-parse-record.repository";
import type { IntentParserPort } from "../../ports/intent-parser.port";
import type { DomainCommandDispatcher } from "../../ports/domain-command-dispatcher";
import type { DomainEventRepository } from "../../../../../shared/application/domain-event-repository";
import type { IntentParseResult } from "../../../../../shared/contracts/intent-parse-result";
import { OrchestrationApplicationService } from "../orchestration-application.service";

const makeCommand = () => ({
  content: "花了35元买咖啡",
  source: { channel: "api" as const, actorId: "user-1" },
  metadata: {},
});

const makeParseResult = (): IntentParseResult => ({
  parserName: "test-parser",
  parserVersion: "0.0.1",
  intentName: "record_finance_entry",
  confidence: 0.9,
  summary: "test",
  commands: [
    {
      type: "record_finance_entry",
      context: "finance",
      payload: {
        amountMinor: 3500,
        currency: "CNY",
        direction: "expense",
        note: "coffee",
        happenedAt: "2026-01-15T10:00:00.000Z",
      },
    },
  ],
  notes: [],
});

describe("OrchestrationApplicationService", () => {
  let service: OrchestrationApplicationService;
  let rawMessageRepo: RawMessageRepository;
  let intentParseRecordRepo: IntentParseRecordRepository;
  let intentParser: IntentParserPort;
  let dispatcher: DomainCommandDispatcher;
  let domainEventRepo: DomainEventRepository;
  let prisma: { $transaction: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    rawMessageRepo = { save: vi.fn() };
    intentParseRecordRepo = { save: vi.fn() };
    intentParser = { parse: vi.fn().mockResolvedValue(makeParseResult()) };
    dispatcher = {
      dispatch: vi.fn().mockResolvedValue([
        {
          id: "evt-1",
          aggregateId: "agg-1",
          aggregateName: "FinanceEntry",
          eventName: "finance.entry.recorded",
          payload: {},
          occurredAt: new Date(),
        },
      ]),
    };
    domainEventRepo = { append: vi.fn() };
    prisma = {
      $transaction: vi.fn((fn: (tx: object) => Promise<unknown>) => fn({})),
    };

    service = new OrchestrationApplicationService(
      prisma as unknown as PrismaClient,
      rawMessageRepo,
      intentParseRecordRepo,
      intentParser,
      dispatcher,
      domainEventRepo,
    );
  });

  it("processes a message through the full pipeline", async () => {
    const result = await service.process(makeCommand());

    expect(result.processingStatus).toBe("dispatched");
    expect(result.intentName).toBe("record_finance_entry");
    expect(result.commandsDispatched).toContain("record_finance_entry");
    expect(result.domainEvents).toContain("finance.entry.recorded");

    expect(rawMessageRepo.save).toHaveBeenCalled();
    expect(intentParseRecordRepo.save).toHaveBeenCalled();
    expect(dispatcher.dispatch).toHaveBeenCalled();
    expect(domainEventRepo.append).toHaveBeenCalled();
  });

  it("attaches trace to dispatched commands", async () => {
    await service.process(makeCommand());

    const dispatchedCommand = (dispatcher.dispatch as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(dispatchedCommand.payload.trace).toBeDefined();
    expect(dispatchedCommand.payload.trace.rawMessageId).toBeDefined();
    expect(dispatchedCommand.payload.trace.parseResultId).toBeDefined();
  });

  it("marks message as failed when parsing throws", async () => {
    (intentParser.parse as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("parse boom"));

    await expect(service.process(makeCommand())).rejects.toThrow("parse boom");

    const lastSaveCall = (rawMessageRepo.save as ReturnType<typeof vi.fn>).mock.calls.at(-1);
    const savedRecord = lastSaveCall?.[0];
    expect(savedRecord?.processingStatus).toBe("failed");
  });

  it("marks message as failed when dispatch throws", async () => {
    (dispatcher.dispatch as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("dispatch boom"));

    await expect(service.process(makeCommand())).rejects.toThrow("dispatch boom");

    const lastSaveCall = (rawMessageRepo.save as ReturnType<typeof vi.fn>).mock.calls.at(-1);
    const savedRecord = lastSaveCall?.[0];
    expect(savedRecord?.processingStatus).toBe("failed");
  });
});
