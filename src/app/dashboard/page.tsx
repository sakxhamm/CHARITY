import Link from "next/link";
import { redirect } from "next/navigation";
import { charityAction, subscribeAction } from "@/app/actions";
import { GlassCard } from "@/components/glass-card";
import { Navbar } from "@/components/navbar";
import { createClient } from "@/lib/supabase/server";
import { toErrorMessage } from "@/lib/supabase/errors";
import { currency } from "@/lib/utils";
import { listRecentScores } from "@/services/score-service";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth");

  const { data: profileRow, error: profileError } = await supabase.from("users").select("*").eq("id", user.id).maybeSingle();
  if (profileError) throw new Error(toErrorMessage(profileError));
  let profile = profileRow;
  if (!profile) {
    const { error: insertErr } = await supabase.from("users").insert({
      id: user.id,
      email: user.email ?? "",
      subscription_status: "inactive",
      charity_percentage: 10,
    });
    if (insertErr) throw new Error(toErrorMessage(insertErr));
    const { data: created, error: readErr } = await supabase.from("users").select("*").eq("id", user.id).single();
    if (readErr) throw new Error(toErrorMessage(readErr));
    profile = created;
  }
  const scores = await listRecentScores(user.id);
  const { data: charities } = await supabase.from("charities").select("*").order("featured", { ascending: false });
  const { data: winnings } = await supabase.from("winners").select("prize").eq("user_id", user.id);
  const totalWinnings = (winnings ?? []).reduce((acc, w) => acc + Number(w.prize), 0);

  return (
    <div>
      <Navbar />
      <main className="mx-auto mt-8 grid w-[95%] max-w-6xl gap-4 md:grid-cols-2">
        <GlassCard className="md:col-span-2">
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="mt-2 text-white/70">Subscription: {profile?.subscription_status ?? "inactive"} ({profile?.plan_type ?? "none"})</p>
          <p className="text-white/70">Winnings: {currency(totalWinnings)}</p>
        </GlassCard>

        <GlassCard>
          <h2 className="mb-3 text-xl font-semibold">Subscription plan</h2>
          <form action={subscribeAction} className="space-y-3">
            <select name="plan" className="w-full rounded-lg border border-white/20 bg-black/20 p-3">
              <option value="monthly">Monthly - £20</option>
              <option value="yearly">Yearly - £199</option>
            </select>
            <button className="w-full rounded-lg bg-cyan-500 p-3 font-semibold">Activate</button>
          </form>
        </GlassCard>

        <GlassCard>
          <h2 className="mb-3 text-xl font-semibold">Charity selection</h2>
          {(charities?.length ?? 0) === 0 ? (
            <p className="text-white/70">
              No charities in the database yet. Run <code className="rounded bg-white/10 px-1">supabase/seed.sql</code> in the
              Supabase SQL Editor, then refresh this page.
            </p>
          ) : (
          <form action={charityAction} className="space-y-3">
            <select
              name="charity_id"
              required
              defaultValue={profile?.charity_id ?? ""}
              className="w-full rounded-lg border border-white/20 bg-black/20 p-3"
            >
              <option value="" disabled hidden>
                Select a charity
              </option>
              {(charities ?? []).map((charity) => (
                <option key={charity.id} value={charity.id}>
                  {charity.name}
                </option>
              ))}
            </select>
            <input name="charity_percentage" type="number" min={10} defaultValue={profile?.charity_percentage ?? 10} className="w-full rounded-lg border border-white/20 bg-black/20 p-3" />
            <button className="w-full rounded-lg bg-fuchsia-500 p-3 font-semibold">Save charity split</button>
          </form>
          )}
        </GlassCard>

        <GlassCard className="md:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Last 5 scores</h2>
            <Link href="/score-entry" className="rounded-lg bg-white/20 px-4 py-2 text-sm">Add score</Link>
          </div>
          <ul className="mt-3 space-y-2 text-white/80">
            {scores.map((s) => (
              <li key={s.id} className="rounded-lg border border-white/10 p-3">
                Score {s.score} - {new Date(s.date).toLocaleDateString()}
              </li>
            ))}
          </ul>
        </GlassCard>
      </main>
    </div>
  );
}
