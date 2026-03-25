import { createClient } from "@/lib/supabase/server";
import { toErrorMessage } from "@/lib/supabase/errors";
import type { PlanType } from "@/types";

export function planPrice(plan: PlanType) {
  return plan === "yearly" ? 199 : 20;
}

export async function activateSubscription(userId: string, plan: PlanType) {
  const supabase = await createClient();
  const startDate = new Date();
  const endDate = new Date(startDate);
  endDate.setMonth(endDate.getMonth() + (plan === "yearly" ? 12 : 1));

  const { error: subErr } = await supabase.from("subscriptions").insert({
    user_id: userId,
    plan,
    start_date: startDate.toISOString(),
    end_date: endDate.toISOString(),
  });
  if (subErr) throw new Error(toErrorMessage(subErr));

  const { error: userErr } = await supabase
    .from("users")
    .update({ subscription_status: "active", plan_type: plan })
    .eq("id", userId);
  if (userErr) throw new Error(toErrorMessage(userErr));
}
