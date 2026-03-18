import type { ApplicationResult } from "../../../../shared/application/application-result";
import type { TransactionContext } from "../../../../shared/application/transaction-context";
import type { CaptureWorkItemCommand } from "../commands/capture-work-item.command";
import type { WorkItemRepository } from "../ports/work-item.repository";
import { WorkItem } from "../../domain/entities/work-item";

export class WorkApplicationService {
  public constructor(private readonly workItemRepository: WorkItemRepository) {}

  public async capture(command: CaptureWorkItemCommand, tx?: TransactionContext): Promise<ApplicationResult<WorkItem>> {
    const workItem = WorkItem.capture({
      title: command.payload.title,
      detail: command.payload.detail,
      dueAt: command.payload.dueAt ? new Date(command.payload.dueAt) : undefined,
      sourceRawMessageId: command.payload.trace?.rawMessageId,
      sourceParseId: command.payload.trace?.parseResultId,
    });

    await this.workItemRepository.save(workItem, tx);

    return {
      data: workItem,
      events: workItem.pullDomainEvents(),
    };
  }
}
