import { runDrawAction } from "@/app/actions";
import { GlassCard } from "@/components/glass-card";
import { Navbar } from "@/components/navbar";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const adminEmails = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const userEmail = user?.email?.toLowerCase();
  const isAdmin = adminEmails.length > 0 && !!userEmail && adminEmails.includes(userEmail);
  if (!isAdmin) redirect(user ? "/dashboard" : "/auth");

  const { data: users } = await supabase.from("users").select("id, email, subscription_status, plan_type").order("email");
  const { data: draws } = await supabase.from("draws").select("*").order("draw_date", { ascending: false });
  const { data: winners } = await supabase.from("winners").select("*").order("created_at", { ascending: false }).limit(25);
  const defaultDrawId = draws?.[0]?.id ?? "";

  return (
    <div>
      <Navbar />
      <main className="mx-auto mt-8 grid w-[95%] max-w-6xl gap-4">
        <GlassCard>
          <h1 className="mb-3 text-2xl font-semibold">Admin panel</h1>
          <p className="text-white/70">Run draw and publish results instantly.</p>
          {(draws?.length ?? 0) === 0 ? (
            <p className="mt-3 text-sm text-amber-200/90">
              No draws found. Run <code className="rounded bg-white/10 px-1">supabase/seed.sql</code> in the Supabase SQL Editor, then refresh.
            </p>
          ) : null}
          <form action={runDrawAction} className="mt-3 flex flex-wrap gap-2">
            <select
              name="draw_id"
              className="min-w-[200px] flex-1 rounded-lg border border-white/20 bg-black/20 p-3"
              defaultValue={defaultDrawId}
            >
              {(draws ?? []).map((draw) => (
                <option key={draw.id} value={draw.id}>
                  {new Date(draw.draw_date).toLocaleDateString()} ({draw.status})
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={!defaultDrawId}
              className="rounded-lg bg-cyan-500 px-5 font-semibold disabled:cursor-not-allowed disabled:opacity-40"
            >
              Run Draw
            </button>
          </form>
        </GlassCard>

        <GlassCard>
          <h2 className="mb-2 text-xl font-semibold">Users</h2>
          <div className="space-y-2 text-sm">
            {(users ?? []).map((user) => (
              <div key={user.id} className="rounded-lg border border-white/10 p-3">
                {user.email} - {user.subscription_status} ({user.plan_type ?? "none"})
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <h2 className="mb-2 text-xl font-semibold">Recent winners</h2>
          <div className="space-y-2 text-sm">
            {(winners ?? []).map((winner) => (
              <div key={winner.id} className="rounded-lg border border-white/10 p-3">
                User {winner.user_id} - {winner.match_type} match - {winner.status}
              </div>
            ))}
          </div>
        </GlassCard>
      </main>
    </div>
  );
}
