import type { InboxItemRepository } from "../ports/inbox-item.repository";
import type { InboxItemPriority, InboxItemStatus } from "../../domain/entities/inbox-item";

export interface InboxItemQueryModel {
  id: string;
  title: string;
  body?: string;
  priority: InboxItemPriority;
  status: InboxItemStatus;
  sourceRawMessageId?: string;
  sourceParseId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResult<T> {
  items: readonly T[];
  limit: number;
  offset: number;
}

export class InboxQueryService {
  public constructor(private readonly inboxItemRepository: InboxItemRepository) {}

  public async listLatest(limit = 20, offset = 0): Promise<PaginatedResult<InboxItemQueryModel>> {
    const items = await this.inboxItemRepository.listLatest(limit, offset);

    return {
      items: items.map((item) => ({
        id: item.id,
        title: item.title,
        body: item.body,
        priority: item.priority,
        status: item.status,
        sourceRawMessageId: item.sourceRawMessageId,
        sourceParseId: item.sourceParseId,
        createdAt: item.createdAt.toISOString(),
        updatedAt: item.updatedAt.toISOString(),
      })),
      limit,
      offset,
    };
  }
}
