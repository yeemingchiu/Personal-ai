import type { PrismaClient } from "@prisma/client";
import { FinanceQueryService } from "../finance/application/queries/finance-query.service";
import { FinanceApplicationService } from "../finance/application/services/finance-application.service";
import { PrismaFinanceEntryRepository } from "../finance/infrastructure/persistence/prisma-finance-entry.repository";
import { InboxQueryService } from "../inbox/application/queries/inbox-query.service";
import { InboxApplicationService } from "../inbox/application/services/inbox-application.service";
import { PrismaInboxItemRepository } from "../inbox/infrastructure/persistence/prisma-inbox-item.repository";
import { LifeOpsQueryService } from "../life-ops/application/queries/life-ops-query.service";
import { LifeOpsApplicationService } from "../life-ops/application/services/life-ops-application.service";
import { PrismaLifeOpsItemRepository } from "../life-ops/infrastructure/persistence/prisma-life-ops-item.repository";
import { ModuleDomainCommandDispatcher } from "../orchestration/application/services/module-domain-command-dispatcher";
import { OrchestrationApplicationService } from "../orchestration/application/services/orchestration-application.service";
import { RuleBasedIntentParser } from "../orchestration/infrastructure/ai/rule-based-intent-parser";
import { PrismaIntentParseRecordRepository } from "../orchestration/infrastructure/persistence/prisma-intent-parse-record.repository";
import { PrismaRawMessageRepository } from "../orchestration/infrastructure/persistence/prisma-raw-message.repository";
import { ReminderQueryService } from "../reminder/application/queries/reminder-query.service";
import { ReminderApplicationService } from "../reminder/application/services/reminder-application.service";
import { PrismaReminderRepository } from "../reminder/infrastructure/persistence/prisma-reminder.repository";
import { WorkQueryService } from "../work/application/queries/work-query.service";
import { WorkApplicationService } from "../work/application/services/work-application.service";
import { PrismaWorkItemRepository } from "../work/infrastructure/persistence/prisma-work-item.repository";
import { PrismaDomainEventRepository } from "../../shared/infrastructure/persistence/prisma/prisma-domain-event-repository";

export interface ApplicationContainer {
  orchestrationApplicationService: OrchestrationApplicationService;
  inboxQueryService: InboxQueryService;
  financeQueryService: FinanceQueryService;
  workQueryService: WorkQueryService;
  lifeOpsQueryService: LifeOpsQueryService;
  reminderQueryService: ReminderQueryService;
}

export const createApplicationContainer = (prisma: PrismaClient): ApplicationContainer => {
  const rawMessageRepository = new PrismaRawMessageRepository(prisma);
  const intentParseRecordRepository = new PrismaIntentParseRecordRepository(prisma);
  const domainEventRepository = new PrismaDomainEventRepository(prisma);
  const intentParser = new RuleBasedIntentParser();

  const inboxRepository = new PrismaInboxItemRepository(prisma);
  const financeRepository = new PrismaFinanceEntryRepository(prisma);
  const workRepository = new PrismaWorkItemRepository(prisma);
  const lifeOpsRepository = new PrismaLifeOpsItemRepository(prisma);
  const reminderRepository = new PrismaReminderRepository(prisma);

  const inboxApplicationService = new InboxApplicationService(inboxRepository);
  const financeApplicationService = new FinanceApplicationService(financeRepository);
  const workApplicationService = new WorkApplicationService(workRepository);
  const lifeOpsApplicationService = new LifeOpsApplicationService(lifeOpsRepository);
  const reminderApplicationService = new ReminderApplicationService(reminderRepository);

  const domainCommandDispatcher = new ModuleDomainCommandDispatcher(
    inboxApplicationService,
    financeApplicationService,
    workApplicationService,
    lifeOpsApplicationService,
    reminderApplicationService,
  );

  return {
    orchestrationApplicationService: new OrchestrationApplicationService(
      prisma,
      rawMessageRepository,
      intentParseRecordRepository,
      intentParser,
      domainCommandDispatcher,
      domainEventRepository,
    ),
    inboxQueryService: new InboxQueryService(inboxRepository),
    financeQueryService: new FinanceQueryService(financeRepository),
    workQueryService: new WorkQueryService(workRepository),
    lifeOpsQueryService: new LifeOpsQueryService(lifeOpsRepository),
    reminderQueryService: new ReminderQueryService(reminderRepository),
  };
};
