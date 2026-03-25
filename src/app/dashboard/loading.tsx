import { LoadingSkeleton } from "@/components/loading-skeleton";

export default function Loading() {
  return (
    <main className="mx-auto mt-8 w-[95%] max-w-6xl">
      <LoadingSkeleton />
    </main>
  );
}
