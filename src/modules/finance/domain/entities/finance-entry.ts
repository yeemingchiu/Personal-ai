import { AggregateRoot } from "../../../../shared/domain/aggregate-root";
import { createDomainEvent } from "../../../../shared/domain/create-domain-event";
import { createId } from "../../../../shared/utils/create-id";
import {
  FINANCE_ENTRY_RECORDED_EVENT,
  type FinanceEntryRecordedPayload,
} from "../events/finance-entry-recorded.event";

export type FinanceDirection = "expense" | "income" | "transfer";

export interface FinanceEntryProps {
  id: string;
  amountMinor: number;
  currency: string;
  direction: FinanceDirection;
  category?: string;
  note?: string;
  happenedAt: Date;
  sourceRawMessageId?: string;
  sourceParseId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface RecordFinanceEntryParams {
  id?: string;
  amountMinor: number;
  currency: string;
  direction: FinanceDirection;
  category?: string;
  note?: string;
  happenedAt: Date;
  sourceRawMessageId?: string;
  sourceParseId?: string;
  createdAt?: Date;
}

export class FinanceEntry extends AggregateRoot<FinanceEntryProps> {
  private constructor(props: FinanceEntryProps) {
    super(props);
  }

  public static recordEntry(params: RecordFinanceEntryParams): FinanceEntry {
    const timestamp = params.createdAt ?? new Date();
    const financeEntry = new FinanceEntry({
      id: params.id ?? createId(),
      amountMinor: params.amountMinor,
      currency: params.currency.toUpperCase(),
      direction: params.direction,
      category: params.category,
      note: params.note,
      happenedAt: params.happenedAt,
      sourceRawMessageId: params.sourceRawMessageId,
      sourceParseId: params.sourceParseId,
      createdAt: timestamp,
      updatedAt: timestamp,
    });

    const payload: FinanceEntryRecordedPayload = {
      financeEntryId: financeEntry.id,
      amountMinor: financeEntry.props.amountMinor,
      currency: financeEntry.props.currency,
      direction: financeEntry.props.direction,
      sourceRawMessageId: financeEntry.props.sourceRawMessageId,
      sourceParseId: financeEntry.props.sourceParseId,
    };

    financeEntry.record(
      createDomainEvent({
        aggregateId: financeEntry.id,
        aggregateName: "FinanceEntry",
        eventName: FINANCE_ENTRY_RECORDED_EVENT,
        payload,
        occurredAt: timestamp,
      }),
    );

    return financeEntry;
  }

  public static rehydrate(props: FinanceEntryProps): FinanceEntry {
    return new FinanceEntry(props);
  }

  get amountMinor(): number {
    return this.props.amountMinor;
  }

  get currency(): string {
    return this.props.currency;
  }

  get direction(): FinanceDirection {
    return this.props.direction;
  }

  get category(): string | undefined {
    return this.props.category;
  }

  get note(): string | undefined {
    return this.props.note;
  }

  get happenedAt(): Date {
    return this.props.happenedAt;
  }

  get sourceRawMessageId(): string | undefined {
    return this.props.sourceRawMessageId;
  }

  get sourceParseId(): string | undefined {
    return this.props.sourceParseId;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  public toPrimitives(): FinanceEntryProps {
    return { ...this.props };
  }
}
