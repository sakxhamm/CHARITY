import { createClient } from "@/lib/supabase/server";
import { toErrorMessage } from "@/lib/supabase/errors";

const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function updateUserCharity(userId: string, charityId: string, percentage: number) {
  if (percentage < 10) {
    throw new Error("Minimum charity contribution is 10%.");
  }
  const trimmed = charityId.trim();
  if (!trimmed || !uuidRe.test(trimmed)) {
    throw new Error("Please choose a charity from the list.");
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("users")
    .update({ charity_id: trimmed, charity_percentage: percentage })
    .eq("id", userId);

  if (error) throw new Error(toErrorMessage(error));
}

export async function getDonationPool() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("users")
    .select("charity_percentage")
    .eq("subscription_status", "active");

  const baseSubscription = 20;
  const total = (data ?? []).reduce(
    (acc, u) => acc + (baseSubscription * (u.charity_percentage ?? 10)) / 100,
    0,
  );
  return total;
}
