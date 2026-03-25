import Link from "next/link";
import { signOutAction } from "@/app/actions";
import { createClient } from "@/lib/supabase/server";

function parseAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS ?? "";
  return raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export async function Navbar() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const userEmail = user?.email?.toLowerCase();
  const isAdmin = !!userEmail && parseAdminEmails().includes(userEmail);

  return (
    <header className="mx-auto mt-4 flex w-[95%] max-w-6xl items-center justify-between rounded-2xl border border-white/20 bg-white/10 px-6 py-4 backdrop-blur-lg">
      <Link href="/" className="text-lg font-semibold tracking-wide">
        CharityPlay
      </Link>
      <nav className="flex items-center gap-4 text-sm text-white/80">
        <Link href="/draw-results">Draw Results</Link>
        {user ? (
          <>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/score-entry">Score Entry</Link>
            {isAdmin ? <Link href="/admin">Admin</Link> : null}
            <form action={signOutAction}>
              <button
                type="submit"
                className="rounded-md border border-white/20 px-3 py-1 text-white/90 transition hover:bg-white/10"
              >
                Sign out
              </button>
            </form>
          </>
        ) : (
          <Link href="/auth">Login / Signup</Link>
        )}
      </nav>
    </header>
  );
}
