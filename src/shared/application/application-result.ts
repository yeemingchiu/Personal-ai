import type { DomainEvent } from "../domain/domain-event";

export interface ApplicationResult<TData> {
  data: TData;
  events: DomainEvent[];
}
