import { createClient } from "@/lib/supabase/server";
import { toErrorMessage } from "@/lib/supabase/errors";

/**
 * Keeps `entries` in sync with the user's rolling scores for the latest draft draw
 * so the draw engine has rows to evaluate when the admin runs the draw.
 */
export async function syncUserEntryForActiveDraftDraw(userId: string) {
  const supabase = await createClient();

  const { data: draft, error: drawError } = await supabase
    .from("draws")
    .select("id")
    .eq("status", "draft")
    .order("draw_date", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (drawError) throw new Error(toErrorMessage(drawError));
  if (!draft) return;

  const { data: scoreRows, error: scoresError } = await supabase
    .from("scores")
    .select("score")
    .eq("user_id", userId)
    .order("date", { ascending: true });

  if (scoresError) throw new Error(toErrorMessage(scoresError));

  const snapshot = (scoreRows ?? []).map((r) => r.score);

  if (snapshot.length === 0) {
    await supabase.from("entries").delete().eq("user_id", userId).eq("draw_id", draft.id);
    return;
  }

  const { error: upsertError } = await supabase.from("entries").upsert(
    {
      user_id: userId,
      draw_id: draft.id,
      user_scores_snapshot: snapshot,
    },
    { onConflict: "user_id,draw_id" },
  );

  if (upsertError) throw new Error(toErrorMessage(upsertError));
}
