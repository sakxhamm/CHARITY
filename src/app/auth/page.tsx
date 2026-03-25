import { signInAction, signUpAction } from "@/app/actions";
import { GlassCard } from "@/components/glass-card";
import { Navbar } from "@/components/navbar";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function AuthPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/dashboard");

  const { created } = await searchParams;
  return (
    <div>
      <Navbar />
      <main className="mx-auto mt-10 grid w-[95%] max-w-4xl gap-6 md:grid-cols-2">
        {created === "1" ? (
          <GlassCard className="md:col-span-2">
            <p className="text-white/90">
              Account created. Sign in with the same email and password. (If your project still requires email confirmation, disable
              it in Supabase → Authentication → Providers → Email, or check your inbox.)
            </p>
          </GlassCard>
        ) : null}
        <GlassCard>
          <h1 className="mb-4 text-2xl font-semibold">Create account</h1>
          <form action={signUpAction} className="space-y-3">
            <input name="email" type="email" required className="w-full rounded-lg border border-white/20 bg-black/20 p-3" placeholder="Email" />
            <input name="password" type="password" required className="w-full rounded-lg border border-white/20 bg-black/20 p-3" placeholder="Password" />
            <button className="w-full rounded-lg bg-cyan-500 p-3 font-semibold">Sign up</button>
          </form>
        </GlassCard>
        <GlassCard>
          <h2 className="mb-4 text-2xl font-semibold">Sign in</h2>
          <form action={signInAction} className="space-y-3">
            <input name="email" type="email" required className="w-full rounded-lg border border-white/20 bg-black/20 p-3" placeholder="Email" />
            <input name="password" type="password" required className="w-full rounded-lg border border-white/20 bg-black/20 p-3" placeholder="Password" />
            <button className="w-full rounded-lg bg-fuchsia-500 p-3 font-semibold">Sign in</button>
          </form>
        </GlassCard>
      </main>
    </div>
  );
}
