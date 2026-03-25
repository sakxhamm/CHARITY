import { addScoreAction } from "@/app/actions";
import { GlassCard } from "@/components/glass-card";
import { Navbar } from "@/components/navbar";

export default function ScoreEntryPage() {
  return (
    <div>
      <Navbar />
      <main className="mx-auto mt-10 w-[95%] max-w-xl">
        <GlassCard>
          <h1 className="mb-4 text-2xl font-semibold">Score entry</h1>
          <p className="mb-4 text-white/70">Enter a score between 1 and 45. The oldest score is replaced automatically after 5 entries.</p>
          <form action={addScoreAction} className="space-y-3">
            <input name="score" type="number" min={1} max={45} required className="w-full rounded-lg border border-white/20 bg-black/20 p-3" placeholder="Score (1-45)" />
            <input name="date" type="date" required className="w-full rounded-lg border border-white/20 bg-black/20 p-3" />
            <button className="w-full rounded-lg bg-cyan-500 p-3 font-semibold">Save score</button>
          </form>
        </GlassCard>
      </main>
    </div>
  );
}
