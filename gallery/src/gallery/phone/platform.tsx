import * as React from "react"
import { Segmented } from "@/registry/jim/ui/segmented"
import { t } from "../i18n"

export type Os = "ios" | "android"

const KEY = "gallery:os"
const listeners = new Set<() => void>()

function detect(): Os {
  try {
    const asked = new URLSearchParams(window.location.hash.split("?")[1]).get("os")
    if (asked === "ios" || asked === "android") return asked
    if (localStorage.getItem(KEY) === "android") return "android"
  } catch {
    // no storage (private mode)
  }
  return "ios"
}
let current: Os = typeof window === "undefined" ? "ios" : detect()

/** The platform the pages show, shared by all of them and remembered. */
export function useOs(): Os {
  return React.useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => current,
    () => "ios",
  )
}
export function setOs(os: Os) {
  current = os
  try {
    localStorage.setItem(KEY, os)
  } catch {
    // not remembered
  }
  listeners.forEach((cb) => cb())
}

/** iPhone / Android, staying in reach as the page scrolls. */
export function OsSwitch() {
  return (
    <div className="sticky top-2 z-(--z-sticky) -mt-4 self-start rounded-md bg-background">
      <Segmented
        aria-label={t("平台", "Platform")}
        value={useOs()}
        onValueChange={(v) => setOs(v as Os)}
        options={[
          { value: "ios", label: "iPhone" },
          { value: "android", label: t("安卓", "Android") },
        ]}
      />
    </div>
  )
}
