import type { LifeOpsItemRepository } from "../ports/life-ops-item.repository";
import type { LifeOpsItemStatus } from "../../domain/entities/life-ops-item";

export interface LifeOpsItemQueryModel {
  id: string;
  title: string;
  detail?: string;
  area?: string;
  status: LifeOpsItemStatus;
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

export class LifeOpsQueryService {
  public constructor(private readonly lifeOpsItemRepository: LifeOpsItemRepository) {}

  public async listLatest(limit = 20, offset = 0): Promise<PaginatedResult<LifeOpsItemQueryModel>> {
    const items = await this.lifeOpsItemRepository.listLatest(limit, offset);

    return {
      items: items.map((item) => ({
        id: item.id,
        title: item.title,
        detail: item.detail,
        area: item.area,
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
