import { Trophy } from "lucide-react";
import { GlassCard } from "@/components/glass-card";
import { Navbar } from "@/components/navbar";
import { WinCelebration } from "@/components/win-celebration";
import { createClient } from "@/lib/supabase/server";
import { currency } from "@/lib/utils";

export default async function DrawResultsPage() {
  const supabase = await createClient();
  const { data: draw } = await supabase
    .from("draws")
    .select("*")
    .eq("status", "published")
    .order("draw_date", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data: winners } = draw?.id
    ? await supabase.from("winners").select("*, users(email)").eq("draw_id", draw.id)
    : { data: null };
  const hasWinners = (winners?.length ?? 0) > 0;

  return (
    <div>
      <Navbar />
      <main className="mx-auto mt-10 w-[95%] max-w-5xl space-y-4">
        <WinCelebration show={hasWinners} />
        <GlassCard>
          <h1 className="text-2xl font-semibold">Latest Draw Results</h1>
          <p className="mt-2 text-white/70">Draw date: {draw ? new Date(draw.draw_date).toLocaleDateString() : "No draw yet"}</p>
          <p className="mt-2 text-3xl font-bold">{draw?.numbers?.join(" - ") || "-"}</p>
        </GlassCard>

        <GlassCard>
          <h2 className="mb-3 text-xl font-semibold">Winners</h2>
          <div className="space-y-2">
            {(winners ?? []).map((winner) => (
              <div key={winner.id} className="flex items-center justify-between rounded-lg border border-white/10 p-3">
                <div className="flex items-center gap-2">
                  <Trophy size={18} />
                  <span>{winner.users?.email}</span>
                </div>
                <span>{winner.match_type} match - {currency(Number(winner.prize))}</span>
              </div>
            ))}
          </div>
        </GlassCard>
      </main>
    </div>
  );
}
