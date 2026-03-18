export const INTENT_PARSE_RECORDED_EVENT = "orchestration.intent_parse.recorded";

export interface IntentParseRecordedPayload {
  parseRecordId: string;
  rawMessageId: string;
  parserName: string;
  parserVersion: string;
  intentName: string;
  commandCount: number;
}
