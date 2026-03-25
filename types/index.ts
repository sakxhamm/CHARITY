export type SubscriptionStatus = "active" | "inactive" | "cancelled";
export type PlanType = "monthly" | "yearly";
export type DrawStatus = "draft" | "published";
export type WinnerStatus = "pending" | "paid";
export type MatchType = 3 | 4 | 5;

export interface UserProfile {
  id: string;
  email: string;
  subscription_status: SubscriptionStatus;
  plan_type: PlanType | null;
  charity_id: string | null;
  charity_percentage: number;
}

export interface Charity {
  id: string;
  name: string;
  description: string;
  image: string | null;
  featured: boolean;
}

export interface Score {
  id: string;
  user_id: string;
  score: number;
  date: string;
  created_at?: string;
}

export interface Draw {
  id: string;
  draw_date: string;
  numbers: number[];
  status: DrawStatus;
}

export interface Entry {
  id: string;
  user_id: string;
  draw_id: string;
  user_scores_snapshot: number[];
}

export interface Winner {
  id: string;
  user_id: string;
  draw_id: string;
  match_type: MatchType;
  prize: number;
  status: WinnerStatus;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan: PlanType;
  start_date: string;
  end_date: string;
}
