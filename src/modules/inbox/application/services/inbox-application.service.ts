import type { ApplicationResult } from "../../../../shared/application/application-result";
import type { TransactionContext } from "../../../../shared/application/transaction-context";
import type { CaptureInboxItemCommand } from "../commands/capture-inbox-item.command";
import type { InboxItemRepository } from "../ports/inbox-item.repository";
import { InboxItem } from "../../domain/entities/inbox-item";

export class InboxApplicationService {
  public constructor(private readonly inboxItemRepository: InboxItemRepository) {}

  public async capture(command: CaptureInboxItemCommand, tx?: TransactionContext): Promise<ApplicationResult<InboxItem>> {
    const inboxItem = InboxItem.capture({
      title: command.payload.title,
      body: command.payload.body,
      priority: command.payload.priority,
      sourceRawMessageId: command.payload.trace?.rawMessageId,
      sourceParseId: command.payload.trace?.parseResultId,
    });

    await this.inboxItemRepository.save(inboxItem, tx);

    return {
      data: inboxItem,
      events: inboxItem.pullDomainEvents(),
    };
  }
}
