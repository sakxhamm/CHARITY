import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  children: React.ReactNode;
};

export function GlassCard({ className, children }: Props) {
  return <div className={cn("glass-card rounded-2xl p-6 shadow-2xl", className)}>{children}</div>;
}
