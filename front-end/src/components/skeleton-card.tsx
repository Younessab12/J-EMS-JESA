import { Skeleton } from "@/components/ui/skeleton"

export function SkeletonCard() {
  return (
    <div className="flex flex-col space-y-3 rounded-lg border bg-card text-card-foreground shadow-sm p-2">
      <Skeleton className="h-[125px] w-full rounded-xl bg-gray-200 dark:bg-accent" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-full bg-gray-200 dark:bg-accent" />
        <Skeleton className="h-4 w-full bg-gray-200 dark:bg-accent" />
      </div>
    </div>
  )
}
