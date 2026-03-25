import { createClient } from "@/lib/supabase/server";
import { toErrorMessage } from "@/lib/supabase/errors";
import type { Score } from "@/types";
import { syncUserEntryForActiveDraftDraw } from "@/services/entry-service";

export async function listRecentScores(userId: string): Promise<Score[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("scores")
    .select("*")
    .eq("user_id", userId)
    .order("date", { ascending: false })
    .limit(5);

  return data ?? [];
}

export async function addScore(userId: string, score: number, date: string) {
  if (score < 1 || score > 45) {
    throw new Error("Score must be between 1 and 45.");
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("scores")
    .select("id")
    .eq("user_id", userId)
    .order("date", { ascending: true });

  if ((existing?.length ?? 0) >= 5) {
    const oldestId = existing?.[0]?.id;
    if (oldestId) {
      await supabase.from("scores").delete().eq("id", oldestId);
    }
  }

  const { error } = await supabase.from("scores").insert({
    user_id: userId,
    score,
    date,
  });

  if (error) throw new Error(toErrorMessage(error));

  await syncUserEntryForActiveDraftDraw(userId);
}
