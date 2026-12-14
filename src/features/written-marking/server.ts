import "server-only";

import { readCachedVerdicts, writeCachedVerdicts } from "@/features/written-marking/data";
import { judgeUnsureBoxes, type UnsureBox, type WorksheetJudgements } from "@/features/written-marking/judge";
import { askSecondOpinion } from "@/features/written-marking/second-opinion";
import { assertRateLimit } from "@/shared/lib/rate-limit";

/** OpenAI calls (one per answer box) each student may use per day. */
export const DAILY_SECOND_OPINIONS = 60;
const TIMEOUT_MS = 15_000;

/** On when both are set; without them written answers are marked by the rules alone. */
function config() {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MARKING_MODEL;
  return apiKey && model ? { apiKey, model, timeoutMs: TIMEOUT_MS } : null;
}

/** Second opinions for a submission's unsure written points (see judge.ts). Never throws. */
export async function judgeWrittenAnswers(userId: string, boxes: UnsureBox[]): Promise<WorksheetJudgements> {
  const settings = config();
  if (!settings || boxes.length === 0) return {};
  try {
    return await judgeUnsureBoxes(boxes, {
      model: settings.model,
      readCache: readCachedVerdicts,
      writeCache: (rows) => writeCachedVerdicts(rows, settings.model),
      allowCall: async () => {
        try {
          await assertRateLimit({ key: `written-ai:${userId}`, limit: DAILY_SECOND_OPINIONS, windowMs: 86_400_000, message: "cap" });
          return true;
        } catch {
          return false;
        }
      },
      ask: (request) => askSecondOpinion(settings, request)
    });
  } catch (error) {
    console.error("written marking failed; marking by the rules alone", error);
    return {};
  }
}
