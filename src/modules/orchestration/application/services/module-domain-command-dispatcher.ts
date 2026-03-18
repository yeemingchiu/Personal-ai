import type { DomainCommand } from "../../../../shared/contracts/intent-parse-result";
import type { DomainEvent } from "../../../../shared/domain/domain-event";
import type { TransactionContext } from "../../../../shared/application/transaction-context";
import type { FinanceApplicationService } from "../../../finance/application/services/finance-application.service";
import type { InboxApplicationService } from "../../../inbox/application/services/inbox-application.service";
import type { LifeOpsApplicationService } from "../../../life-ops/application/services/life-ops-application.service";
import type { ReminderApplicationService } from "../../../reminder/application/services/reminder-application.service";
import type { WorkApplicationService } from "../../../work/application/services/work-application.service";
import type { DomainCommandDispatcher } from "../ports/domain-command-dispatcher";

export class ModuleDomainCommandDispatcher implements DomainCommandDispatcher {
  public constructor(
    private readonly inboxApplicationService: InboxApplicationService,
    private readonly financeApplicationService: FinanceApplicationService,
    private readonly workApplicationService: WorkApplicationService,
    private readonly lifeOpsApplicationService: LifeOpsApplicationService,
    private readonly reminderApplicationService: ReminderApplicationService,
  ) {}

  public async dispatch(command: DomainCommand, tx?: TransactionContext): Promise<DomainEvent[]> {
    switch (command.type) {
      case "capture_inbox_item":
        return (await this.inboxApplicationService.capture(command, tx)).events;
      case "record_finance_entry":
        return (await this.financeApplicationService.record(command, tx)).events;
      case "capture_work_item":
        return (await this.workApplicationService.capture(command, tx)).events;
      case "capture_life_ops_item":
        return (await this.lifeOpsApplicationService.capture(command, tx)).events;
      case "schedule_reminder":
        return (await this.reminderApplicationService.schedule(command, tx)).events;
      default:
        return this.assertNever(command);
    }
  }

  private assertNever(command: never): never {
    throw new Error(`Unhandled domain command: ${JSON.stringify(command)}`);
  }
}
