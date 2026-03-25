"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { toErrorMessage } from "@/lib/supabase/errors";
import { addScore } from "@/services/score-service";
import { activateSubscription } from "@/services/subscription-service";
import { runDraw } from "@/services/draw-service";
import { getDonationPool, updateUserCharity } from "@/services/charity-service";

export async function signUpAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw new Error(toErrorMessage(error));
  if (data.user) {
    await supabase.from("users").upsert(
      { id: data.user.id, email, subscription_status: "inactive", charity_percentage: 10 },
      { onConflict: "id" },
    );
  }
  redirect("/auth?created=1");
}

export async function signInAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(toErrorMessage(error));
  redirect("/dashboard");
}

export async function signOutAction() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(toErrorMessage(error));
  redirect("/auth");
}

export async function subscribeAction(formData: FormData) {
  const plan = String(formData.get("plan") ?? "monthly") as "monthly" | "yearly";
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/auth");
  await activateSubscription(data.user.id, plan);
  revalidatePath("/dashboard");
}

export async function addScoreAction(formData: FormData) {
  const score = Number(formData.get("score"));
  const date = String(formData.get("date"));
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/auth");
  await addScore(data.user.id, score, date);
  revalidatePath("/dashboard");
  revalidatePath("/score-entry");
}

export async function charityAction(formData: FormData) {
  const charityId = String(formData.get("charity_id"));
  const percentage = Number(formData.get("charity_percentage"));
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/auth");
  await updateUserCharity(data.user.id, charityId, percentage);
  revalidatePath("/dashboard");
}

export async function runDrawAction(formData: FormData) {
  const drawId = String(formData.get("draw_id") ?? "").trim();
  if (!drawId) {
    throw new Error("Add a draft draw in the database (see supabase/seed.sql), then select it.");
  }
  const pool = await getDonationPool();
  await runDraw(drawId, pool);
  revalidatePath("/draw-results");
  revalidatePath("/admin");
  redirect("/draw-results");
}
