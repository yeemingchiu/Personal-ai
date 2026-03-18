import type { DomainCommand, IntentParseResult } from "../../../../shared/contracts/intent-parse-result";
import type { RawMessageInput } from "../../../../shared/contracts/raw-message";
import type { IntentParserPort } from "../../application/ports/intent-parser.port";

const whitespace = /\s+/g;
const numericAmountPattern = /-?\d+(?:\.\d{1,2})?/;
const financeCurrencySuffixPattern = /(?:元|块|人民币|cny|rmb|usd|eur|美金|欧元|¥|￥|\$|€)?/i;
const financeAmountPatterns = [
  new RegExp(
    String.raw`(?:花了|花费|支出|用了|支付(?:了)?|付了|消费了|spent|paid|bought)\s*(${numericAmountPattern.source})\s*${financeCurrencySuffixPattern.source}`,
    "i",
  ),
  new RegExp(
    String.raw`(?:收入|收到|退款|报销|工资|赚了|received|income|refund|reimbursed|salary|earned)\s*(${numericAmountPattern.source})\s*${financeCurrencySuffixPattern.source}`,
    "i",
  ),
  new RegExp(
    String.raw`(?:转账|转了|转出|转入|transfer(?:red)?|moved money|moved funds)\s*(${numericAmountPattern.source})\s*${financeCurrencySuffixPattern.source}`,
    "i",
  ),
  new RegExp(
    String.raw`(${numericAmountPattern.source})\s*(?:元|块|人民币|cny|rmb|usd|eur|美金|欧元|¥|￥|\$|€)`,
    "i",
  ),
  new RegExp(String.raw`(?:¥|￥|\$|€)\s*(${numericAmountPattern.source})`, "i"),
];

const normalizeText = (value: string): string => value.replace(whitespace, " ").trim();

const buildTitle = (value: string, fallback = "Untitled item"): string => {
  const normalized = normalizeText(value);
  return normalized.length > 0 ? normalized.slice(0, 120) : fallback;
};

const readMetadataString = (rawMessage: RawMessageInput, key: string): string | undefined => {
  const candidate = rawMessage.metadata[key];
  return typeof candidate === "string" && candidate.trim().length > 0 ? candidate.trim() : undefined;
};

const toIsoString = (value: string | undefined): string | undefined => {
  if (value === undefined) {
    return undefined;
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return undefined;
  }

  return parsed.toISOString();
};

const inferCurrency = (content: string): string => {
  if (content.includes("$")) {
    return "USD";
  }

  if (content.includes("€")) {
    return "EUR";
  }

  if (/(元|人民币|块)/.test(content)) {
    return "CNY";
  }

  return "CNY";
};

const inferFinanceDirection = (content: string): "expense" | "income" | "transfer" => {
  const lower = content.toLowerCase();

  if (/(received|income|salary|refund|reimbursed|earned|收入|工资|退款|报销|赚了|收到)/.test(lower)) {
    return "income";
  }

  if (/(transfer|moved money|moved funds|转账|转了|转出|转入)/.test(lower)) {
    return "transfer";
  }

  return "expense";
};

const inferFinanceCategory = (content: string): string | undefined => {
  const lower = content.toLowerCase();

  if (/(coffee|restaurant|lunch|dinner|breakfast|food|grocery)/.test(lower)) {
    return "food";
  }

  if (/(咖啡|早餐|午饭|午餐|晚饭|晚餐|吃饭|外卖|餐厅|买菜|超市)/.test(lower)) {
    return "food";
  }

  if (/(rent|mortgage|utility|electric|water|internet)/.test(lower)) {
    return "housing";
  }

  if (/(房租|电费|水费|燃气|网费|物业)/.test(lower)) {
    return "housing";
  }

  if (/(taxi|uber|train|bus|flight|metro|transport)/.test(lower)) {
    return "transport";
  }

  if (/(打车|地铁|公交|高铁|火车|机票|交通)/.test(lower)) {
    return "transport";
  }

  return undefined;
};

const extractAmountMinor = (content: string): number | undefined => {
  const normalizedContent = content.replace(/,/g, "");

  for (const pattern of financeAmountPatterns) {
    const match = normalizedContent.match(pattern);

    if (!match || match[1] === undefined) {
      continue;
    }

    const amount = Number.parseFloat(match[1]);

    if (Number.isNaN(amount)) {
      continue;
    }

    return Math.round(amount * 100);
  }

  return undefined;
};

const defaultReminderTime = (rawMessage: RawMessageInput): string => {
  const baseline = rawMessage.receivedAt ?? new Date();
  return new Date(baseline.getTime() + 24 * 60 * 60 * 1000).toISOString();
};

export class RuleBasedIntentParser implements IntentParserPort {
  public async parse(rawMessage: RawMessageInput): Promise<IntentParseResult> {
    const content = normalizeText(rawMessage.content);
    const lower = content.toLowerCase();

    if (/(remind me|remember to|reminder|alarm|提醒|记得)/.test(lower)) {
      const metadataReminder = toIsoString(readMetadataString(rawMessage, "remindAt"));
      const remindAt = metadataReminder ?? defaultReminderTime(rawMessage);
      const notes =
        metadataReminder === undefined
          ? ["No valid reminder time supplied; defaulted to 24 hours from receipt."]
          : [];

      const command: DomainCommand = {
        type: "schedule_reminder",
        context: "reminder",
        payload: {
          title: buildTitle(
            content
              .replace(/remind me to/i, "")
              .replace(/remember to/i, "")
              .replace(/reminder:?/i, ""),
            "Reminder",
          ),
          note: content,
          remindAt,
        },
      };

      return {
        parserName: "rule-based-intent-parser",
        parserVersion: "0.1.0",
        intentName: "schedule_reminder",
        confidence: 0.79,
        summary: "Message classified as a reminder request.",
        commands: [command],
        notes,
      };
    }

    const amountMinor = extractAmountMinor(content);

    if (
      amountMinor !== undefined &&
      /(spent|paid|bought|received|income|refund|reimbursed|salary|transfer|花了|花费|支出|买了|收入|退款|报销|工资|转账|转了)/.test(
        lower,
      )
    ) {
      const command: DomainCommand = {
        type: "record_finance_entry",
        context: "finance",
        payload: {
          amountMinor,
          currency: inferCurrency(content),
          direction: inferFinanceDirection(content),
          category: inferFinanceCategory(content),
          note: content,
          happenedAt: (rawMessage.receivedAt ?? new Date()).toISOString(),
        },
      };

      return {
        parserName: "rule-based-intent-parser",
        parserVersion: "0.1.0",
        intentName: "record_finance_entry",
        confidence: 0.83,
        summary: "Message classified as a finance record.",
        commands: [command],
        notes: [],
      };
    }

    if (/(client|project|roadmap|meeting|follow up|pr\b|deploy|ship|bug|sprint|项目|客户|会议|提交|需求|发布|缺陷)/.test(lower)) {
      const dueAt = toIsoString(readMetadataString(rawMessage, "dueAt"));
      const command: DomainCommand = {
        type: "capture_work_item",
        context: "work",
        payload: {
          title: buildTitle(content),
          detail: content,
          dueAt,
        },
      };

      return {
        parserName: "rule-based-intent-parser",
        parserVersion: "0.1.0",
        intentName: "capture_work_item",
        confidence: 0.7,
        summary: "Message classified as a work item.",
        commands: [command],
        notes: [],
      };
    }

    if (/(buy|groceries|doctor|home|clean|renew|bill|insurance|laundry|repair|买|医生|家里|清洁|续费|账单|保险|洗衣|维修|纸巾)/.test(lower)) {
      const dueAt = toIsoString(readMetadataString(rawMessage, "dueAt"));
      const area =
        /(doctor|insurance)/.test(lower) ? "admin" : /(home|clean|repair|laundry)/.test(lower) ? "household" : "errands";

      const command: DomainCommand = {
        type: "capture_life_ops_item",
        context: "life-ops",
        payload: {
          title: buildTitle(content),
          detail: content,
          area,
          dueAt,
        },
      };

      return {
        parserName: "rule-based-intent-parser",
        parserVersion: "0.1.0",
        intentName: "capture_life_ops_item",
        confidence: 0.68,
        summary: "Message classified as a life-ops item.",
        commands: [command],
        notes: [],
      };
    }

    const fallbackCommand: DomainCommand = {
      type: "capture_inbox_item",
      context: "inbox",
      payload: {
        title: buildTitle(content),
        body: content,
        priority: "medium",
      },
    };

    return {
      parserName: "rule-based-intent-parser",
      parserVersion: "0.1.0",
      intentName: "capture_inbox_item",
      confidence: 0.55,
      summary: "Message captured in inbox for later triage.",
      commands: [fallbackCommand],
      notes: [],
    };
  }
}
