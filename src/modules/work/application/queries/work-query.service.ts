import type { WorkItemRepository } from "../ports/work-item.repository";
import type { WorkItemStatus } from "../../domain/entities/work-item";

export interface WorkItemQueryModel {
  id: string;
  title: string;
  detail?: string;
  status: WorkItemStatus;
  dueAt?: string;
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

export class WorkQueryService {
  public constructor(private readonly workItemRepository: WorkItemRepository) {}

  public async listLatest(limit = 20, offset = 0): Promise<PaginatedResult<WorkItemQueryModel>> {
    const items = await this.workItemRepository.listLatest(limit, offset);

    return {
      items: items.map((item) => ({
        id: item.id,
        title: item.title,
        detail: item.detail,
        status: item.status,
        dueAt: item.dueAt?.toISOString(),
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
