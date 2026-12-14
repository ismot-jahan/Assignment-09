import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl space-y-4 p-8">
      <Skeleton className="h-10 w-1/3" />
      <Skeleton className="h-72 w-full" />
    </div>
  );
}