import { createAdminClient } from "@/lib/supabase/admin";
import { toErrorMessage } from "@/lib/supabase/errors";
import type { MatchType } from "@/types";

const PRIZE_SPLIT: Record<MatchType, number> = {
  5: 0.4,
  4: 0.35,
  3: 0.25,
};

export function generateDrawNumbers() {
  const set = new Set<number>();
  while (set.size < 5) {
    set.add(Math.floor(Math.random() * 45) + 1);
  }
  return [...set].sort((a, b) => a - b);
}

export function countMatches(a: number[], b: number[]) {
  return a.filter((n) => b.includes(n)).length;
}

export function calculatePrize(amountPool: number, matchType: MatchType) {
  return amountPool * PRIZE_SPLIT[matchType];
}

export async function runDraw(drawId: string, donationPool: number) {
  const supabase = createAdminClient();
  if (!supabase) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is not set. Add it in .env (Supabase Dashboard → Settings → API → service_role).",
    );
  }
  const drawNumbers = generateDrawNumbers();

  const { error: drawErr } = await supabase
    .from("draws")
    .update({ numbers: drawNumbers, status: "published" })
    .eq("id", drawId);
  if (drawErr) throw new Error(toErrorMessage(drawErr));

  const { data: entries, error: entriesErr } = await supabase
    .from("entries")
    .select("*")
    .eq("draw_id", drawId);
  if (entriesErr) throw new Error(toErrorMessage(entriesErr));

  let rollover = 0;

  for (const entry of entries ?? []) {
    const matches = countMatches(entry.user_scores_snapshot, drawNumbers);
    if (matches >= 3) {
      const matchType = matches as MatchType;
      const prize = calculatePrize(donationPool, matchType);

      const { error: winErr } = await supabase.from("winners").insert({
        user_id: entry.user_id,
        draw_id: drawId,
        match_type: matchType,
        prize,
        status: "pending",
      });
      if (winErr) throw new Error(toErrorMessage(winErr));
    } else {
      rollover += 1;
    }
  }

  return { drawNumbers, rolloverCount: rollover };
}
