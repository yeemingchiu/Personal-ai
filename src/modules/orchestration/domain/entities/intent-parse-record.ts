import type { DomainCommand, IntentParseResult } from "../../../../shared/contracts/intent-parse-result";
import { AggregateRoot } from "../../../../shared/domain/aggregate-root";
import { createDomainEvent } from "../../../../shared/domain/create-domain-event";
import { createId } from "../../../../shared/utils/create-id";
import {
  INTENT_PARSE_RECORDED_EVENT,
  type IntentParseRecordedPayload,
} from "../events/intent-parse-recorded.event";

export interface IntentParseRecordProps {
  id: string;
  rawMessageId: string;
  parserName: string;
  parserVersion: string;
  intentName: string;
  confidence: number;
  summary?: string;
  commands: DomainCommand[];
  notes: string[];
  createdAt: Date;
}

export class IntentParseRecord extends AggregateRoot<IntentParseRecordProps> {
  private constructor(props: IntentParseRecordProps) {
    super(props);
  }

  public static recordForRawMessage(
    rawMessageId: string,
    parseResult: IntentParseResult,
  ): IntentParseRecord {
    const timestamp = new Date();
    const record = new IntentParseRecord({
      id: createId(),
      rawMessageId,
      parserName: parseResult.parserName,
      parserVersion: parseResult.parserVersion,
      intentName: parseResult.intentName,
      confidence: parseResult.confidence,
      summary: parseResult.summary,
      commands: [...parseResult.commands],
      notes: [...parseResult.notes],
      createdAt: timestamp,
    });

    const payload: IntentParseRecordedPayload = {
      parseRecordId: record.id,
      rawMessageId,
      parserName: record.props.parserName,
      parserVersion: record.props.parserVersion,
      intentName: record.props.intentName,
      commandCount: record.props.commands.length,
    };

    record.record(
      createDomainEvent({
        aggregateId: record.id,
        aggregateName: "IntentParseRecord",
        eventName: INTENT_PARSE_RECORDED_EVENT,
        payload,
        occurredAt: timestamp,
      }),
    );

    return record;
  }

  public static rehydrate(props: IntentParseRecordProps): IntentParseRecord {
    return new IntentParseRecord(props);
  }

  get commands(): readonly DomainCommand[] {
    return this.props.commands;
  }

  get intentName(): string {
    return this.props.intentName;
  }

  public toPrimitives(): IntentParseRecordProps {
    return {
      ...this.props,
      commands: [...this.props.commands],
      notes: [...this.props.notes],
    };
  }
}
