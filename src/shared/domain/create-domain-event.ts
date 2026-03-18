import type { DomainEvent } from "./domain-event";
import { createId } from "../utils/create-id";

export interface CreateDomainEventParams<TPayload extends object> {
  aggregateId: string;
  aggregateName: string;
  eventName: string;
  payload: TPayload;
  occurredAt?: Date;
}

export const createDomainEvent = <TPayload extends object>(
  params: CreateDomainEventParams<TPayload>,
): DomainEvent<TPayload> => ({
  id: createId(),
  aggregateId: params.aggregateId,
  aggregateName: params.aggregateName,
  eventName: params.eventName,
  payload: params.payload,
  occurredAt: params.occurredAt ?? new Date(),
});
