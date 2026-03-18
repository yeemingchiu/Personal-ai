import type { ApplicationResult } from "../../../../shared/application/application-result";
import type { TransactionContext } from "../../../../shared/application/transaction-context";
import type { CaptureLifeOpsItemCommand } from "../commands/capture-life-ops-item.command";
import type { LifeOpsItemRepository } from "../ports/life-ops-item.repository";
import { LifeOpsItem } from "../../domain/entities/life-ops-item";

export class LifeOpsApplicationService {
  public constructor(private readonly lifeOpsItemRepository: LifeOpsItemRepository) {}

  public async capture(command: CaptureLifeOpsItemCommand, tx?: TransactionContext): Promise<ApplicationResult<LifeOpsItem>> {
    const item = LifeOpsItem.capture({
      title: command.payload.title,
      detail: command.payload.detail,
      area: command.payload.area,
      dueAt: command.payload.dueAt ? new Date(command.payload.dueAt) : undefined,
      sourceRawMessageId: command.payload.trace?.rawMessageId,
      sourceParseId: command.payload.trace?.parseResultId,
    });

    await this.lifeOpsItemRepository.save(item, tx);

    return {
      data: item,
      events: item.pullDomainEvents(),
    };
  }
}
