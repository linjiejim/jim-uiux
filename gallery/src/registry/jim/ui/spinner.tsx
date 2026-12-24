import { cn } from "@/lib/utils"
import { LoaderCircle } from "@/registry/jim/lib/icons"

/** Short waits only (a button, a field). Content loading uses Skeleton. */
export function Spinner({ className, label }: { className?: string; label?: string }) {
  return (
    <LoaderCircle
      role={label ? "status" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("size-4 animate-spin", className)}
    />
  )
}
