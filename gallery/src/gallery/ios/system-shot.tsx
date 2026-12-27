import * as React from "react"
import { cn } from "@/lib/utils"

/** A screenshot of the real system controls (iOS 26.5 simulator, sample data), light or dark with the page. */
export function SystemShot({ light, dark, alt, caption }: { light: string; dark?: string; alt: string; caption?: React.ReactNode }) {
  return (
    <figure className="flex min-w-0 flex-col items-center gap-3">
      <img src={light} alt={alt} loading="lazy" className={cn("w-[281px] max-w-full rounded-[38px] border-[1.5px] border-input", dark && "dark:hidden")} />
      {dark && <img src={dark} alt={alt} loading="lazy" className="hidden w-[281px] max-w-full rounded-[38px] border-[1.5px] border-input dark:block" />}
      {caption && <figcaption className="max-w-[17rem] text-center text-small text-muted-foreground">{caption}</figcaption>}
    </figure>
  )
}
