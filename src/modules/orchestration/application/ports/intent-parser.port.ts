import type { IntentParseResult } from "../../../../shared/contracts/intent-parse-result";
import type { RawMessageInput } from "../../../../shared/contracts/raw-message";

export interface IntentParserPort {
  parse(rawMessage: RawMessageInput): Promise<IntentParseResult>;
}
