import Link from "next/link";
import { HeartHandshake, Trophy, Sparkles } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { GlassCard } from "@/components/glass-card";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="pb-12">
      <Navbar />
      <main className="mx-auto mt-16 w-[95%] max-w-6xl space-y-10">
        <section className="space-y-6 text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-white/80">
            <Sparkles size={16} /> Premium charity draw platform
          </p>
          <h1 className="text-5xl font-bold leading-tight md:text-7xl">Play. Win. Give Back.</h1>
          <p className="mx-auto max-w-2xl text-white/70">
            Subscribe monthly or yearly, submit your latest scores, and fund meaningful causes while
            entering weekly draws.
          </p>
          <Link
            href={user ? "/dashboard" : "/auth"}
            className="inline-flex rounded-xl bg-gradient-to-r from-cyan-500 to-fuchsia-500 px-6 py-3 font-semibold text-white transition hover:scale-105"
          >
            {user ? "Go to dashboard" : "Subscribe"}
          </Link>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <GlassCard>
            <Trophy className="mb-2" />
            <h2 className="text-xl font-semibold">How it works</h2>
            <p className="mt-2 text-white/70">Add scores, enter draws, and win on 3, 4, or 5 matches.</p>
          </GlassCard>
          <GlassCard>
            <HeartHandshake className="mb-2" />
            <h2 className="text-xl font-semibold">Charity impact</h2>
            <p className="mt-2 text-white/70">Choose your charity and contribute at least 10% of your plan.</p>
          </GlassCard>
          <GlassCard>
            <Sparkles className="mb-2" />
            <h2 className="text-xl font-semibold">Premium experience</h2>
            <p className="mt-2 text-white/70">Fast dashboard, live draw highlights, and instant updates.</p>
          </GlassCard>
        </section>
      </main>
    </div>
  );
}
