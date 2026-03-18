export interface DomainEvent<TPayload extends object = object> {
  readonly id: string;
  readonly aggregateId: string;
  readonly aggregateName: string;
  readonly eventName: string;
  readonly payload: TPayload;
  readonly occurredAt: Date;
}
