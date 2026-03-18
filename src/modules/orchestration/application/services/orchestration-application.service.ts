import type { PrismaClient } from "@prisma/client";
import type { DomainCommand, IntentParseResult } from "../../../../shared/contracts/intent-parse-result";
import { IntentParseResultSchema } from "../../../../shared/contracts/intent-parse-result";
import { RawMessageInputSchema } from "../../../../shared/contracts/raw-message";
import type { DomainEventRepository } from "../../../../shared/application/domain-event-repository";
import { logger } from "../../../../shared/infrastructure/logger";
import type { ProcessRawMessageCommand } from "../commands/process-raw-message.command";
import type { DomainCommandDispatcher } from "../ports/domain-command-dispatcher";
import type { IntentParseRecordRepository } from "../ports/intent-parse-record.repository";
import type { IntentParserPort } from "../ports/intent-parser.port";
import type { RawMessageRepository } from "../ports/raw-message.repository";
import { IntentParseRecord } from "../../domain/entities/intent-parse-record";
import { RawMessageRecord } from "../../domain/entities/raw-message-record";

export interface ProcessRawMessageResult {
  rawMessageId: string;
  parseResultId: string;
  intentName: string;
  processingStatus: "dispatched";
  commandsDispatched: DomainCommand["type"][];
  domainEvents: string[];
}

export class OrchestrationApplicationService {
  public constructor(
    private readonly prisma: PrismaClient,
    private readonly rawMessageRepository: RawMessageRepository,
    private readonly intentParseRecordRepository: IntentParseRecordRepository,
    private readonly intentParser: IntentParserPort,
    private readonly domainCommandDispatcher: DomainCommandDispatcher,
    private readonly domainEventRepository: DomainEventRepository,
  ) {}

  public async process(command: ProcessRawMessageCommand): Promise<ProcessRawMessageResult> {
    const rawMessageInput = RawMessageInputSchema.parse(command);
    const rawMessageRecord = RawMessageRecord.receive(rawMessageInput);

    await this.rawMessageRepository.save(rawMessageRecord);
    await this.domainEventRepository.append(rawMessageRecord.pullDomainEvents());

    logger.info({ rawMessageId: rawMessageRecord.id }, "raw message received");

    try {
      const parseResult = await this.parse(rawMessageInput);

      return await this.prisma.$transaction(async (tx) => {
        const parseRecord = IntentParseRecord.recordForRawMessage(rawMessageRecord.id, parseResult);

        await this.intentParseRecordRepository.save(parseRecord, tx);
        await this.domainEventRepository.append(parseRecord.pullDomainEvents(), tx);

        rawMessageRecord.markParsed();
        await this.rawMessageRepository.save(rawMessageRecord, tx);
        await this.domainEventRepository.append(rawMessageRecord.pullDomainEvents(), tx);

        const tracedCommands = parseRecord.commands.map((domainCommand) =>
          this.attachTrace(domainCommand, rawMessageRecord.id, parseRecord.id),
        );

        const dispatchedEventNames: string[] = [];

        for (const domainCommand of tracedCommands) {
          const events = await this.domainCommandDispatcher.dispatch(domainCommand, tx);
          await this.domainEventRepository.append(events, tx);
          dispatchedEventNames.push(...events.map((event) => event.eventName));
        }

        rawMessageRecord.markDispatched();
        await this.rawMessageRepository.save(rawMessageRecord, tx);
        await this.domainEventRepository.append(rawMessageRecord.pullDomainEvents(), tx);

        const result = {
          rawMessageId: rawMessageRecord.id,
          parseResultId: parseRecord.id,
          intentName: parseRecord.intentName,
          processingStatus: "dispatched" as const,
          commandsDispatched: tracedCommands.map((item) => item.type),
          domainEvents: dispatchedEventNames,
        };

        logger.info({ rawMessageId: result.rawMessageId, intent: result.intentName }, "message dispatched");

        return result;
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : "Unknown orchestration error";
      logger.error({ err: error, rawMessageId: rawMessageRecord.id }, "orchestration failed");
      rawMessageRecord.markFailed(reason);
      await this.rawMessageRepository.save(rawMessageRecord);
      await this.domainEventRepository.append(rawMessageRecord.pullDomainEvents());
      throw error;
    }
  }

  private async parse(command: ProcessRawMessageCommand): Promise<IntentParseResult> {
    const parseResult = await this.intentParser.parse(command);
    return IntentParseResultSchema.parse(parseResult);
  }

  private attachTrace(
    command: DomainCommand,
    rawMessageId: string,
    parseResultId: string,
  ): DomainCommand {
    return {
      ...command,
      payload: {
        ...command.payload,
        trace: { rawMessageId, parseResultId },
      },
    } as DomainCommand;
  }
}
