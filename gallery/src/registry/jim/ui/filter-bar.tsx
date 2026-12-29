"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Check, ChevronDown, Search, X } from "@/registry/jim/lib/icons"
import { s } from "@/registry/jim/lib/strings"
import { Button } from "@/registry/jim/ui/button"
import { fieldBare, fieldBox } from "@/registry/jim/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/jim/ui/popover"

/*
 * List filtering:
 *   - search first, then up to 3–4 filters; more filters → a "筛选" popover
 *   - every active filter is visible on its own trigger ("状态：进行中 ✕");
 *     nothing filters the list without showing it here
 *   - booleans are All / Yes / No, not a switch
 *   - "清除" appears only when something is active
 *   - filters live in the URL so a filtered view can be shared and restored
 */
export function FilterBar({ className, children, onClear, active }: { className?: string; children: React.ReactNode; onClear?: () => void; active?: boolean }) {
  const ref = React.useRef<HTMLDivElement>(null)
  return (
    <div ref={ref} role="search" className={cn("mb-3 flex shrink-0 flex-wrap items-center gap-2", className)}>
      {children}
      {active && onClear && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            // 清除 unmounts itself: keep focus in the bar
            ref.current?.querySelector<HTMLElement>("input, button")?.focus()
            onClear()
          }}
          className="text-muted-foreground"
        >
          {s().clear}
        </Button>
      )}
    </div>
  )
}

/**
 * Search box. Debounce the query yourself (useDebouncedValue, 250ms). Esc clears. `children`: what else is in it, at
 * its end (a way of searching). The rest goes to the input.
 */
export function SearchInput({
  value,
  onValueChange,
  placeholder = s().searchPlaceholder,
  className,
  children,
  ref,
  onKeyDown,
  ...props
}: {
  value: string
  onValueChange: (v: string) => void
  placeholder?: string
  /** The box's: 240 wide unless this says otherwise. */
  className?: string
  children?: React.ReactNode
} & Omit<React.ComponentProps<"input">, "value" | "onChange" | "type" | "className">) {
  const own = React.useRef<HTMLInputElement>(null)
  React.useImperativeHandle(ref, () => own.current!, [])
  return (
    <label className={cn(fieldBox, "flex h-(--control-sm) w-60 cursor-text items-center gap-1.5 pr-1 pl-2 max-sm:w-full", className)}>
      <Search className="size-4 shrink-0 text-faint-foreground" aria-hidden />
      <input
        ref={own}
        type="search"
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(e) => onValueChange(e.target.value)}
        onKeyDown={(e) => {
          onKeyDown?.(e)
          if (e.defaultPrevented || e.key !== "Escape" || !value) return
          e.stopPropagation()
          onValueChange("")
        }}
        className={cn(fieldBare, "h-full w-full text-small [&::-webkit-search-cancel-button]:hidden")}
        {...props}
      />
      {value && (
        <button
          type="button"
          aria-label={s().clear}
          // The input keeps the focus.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onValueChange("")}
          // hit area 44 on touch
          className="relative grid size-5 shrink-0 place-items-center rounded-sm text-faint-foreground hover:text-foreground after:absolute pointer-coarse:after:-inset-3"
        >
          <X className="size-3.5" />
        </button>
      )}
      {children}
    </label>
  )
}

/**
 * One filter as a chip. Unset: "状态 ⌄". Set: "状态：进行中 ✕".
 * Single choice; `options` include no "全部" — clearing is the ✕.
 */
export function FilterSelect({
  label,
  value,
  onValueChange,
  options,
}: {
  label: string
  value: string | undefined
  onValueChange: (v: string | undefined) => void
  options: { value: string; label: string }[]
}) {
  const [open, setOpen] = React.useState(false)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const current = options.find((o) => o.value === value)
  return (
    <div
      className={cn(
        "inline-flex h-(--control-sm) items-center rounded-md border text-small",
        current ? "border-input bg-selected" : "border-dashed border-input",
      )}
    >
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            ref={triggerRef}
            type="button"
            className={cn(
              "inline-flex h-full items-center gap-1 rounded-md px-2.5 hover:bg-accent focus-inset",
              current ? "pr-1.5 font-medium text-foreground" : "text-muted-foreground",
            )}
          >
            {label}
            {current ? <span>：{current.label}</span> : <ChevronDown className="size-3.5" />}
          </button>
        </PopoverTrigger>
        <PopoverContent aria-label={label} className="max-h-[min(20rem,var(--radix-popover-content-available-height))] w-56 p-1">
          <ul role="listbox" aria-label={label}>
            {options.map((o) => (
              <li key={o.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={o.value === value}
                  onClick={() => {
                    onValueChange(o.value)
                    setOpen(false)
                  }}
                  className="relative flex min-h-(--control-md) w-full items-center rounded-sm px-2 pr-8 text-left text-body hover:bg-accent focus-visible:bg-accent focus-inset"
                >
                  {o.label}
                  {o.value === value && <Check className="absolute right-2 size-4" />}
                </button>
              </li>
            ))}
          </ul>
        </PopoverContent>
      </Popover>
      {current && (
        <button
          type="button"
          aria-label={`${s().clear} ${label}`}
          onClick={() => {
            // ✕ unmounts itself: focus goes back to the chip
            triggerRef.current?.focus()
            onValueChange(undefined)
          }}
          // hit area 44 on touch
          className="relative mr-1 grid size-5 place-items-center rounded-sm text-muted-foreground focus-inset hover:bg-accent hover:text-foreground after:absolute pointer-coarse:after:-inset-3"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  )
}

/** Boolean filter: All / Yes / No. */
export function FilterBoolean({
  label,
  value,
  onValueChange,
  yes = s().yes,
  no = s().no,
}: {
  label: string
  value: boolean | undefined
  onValueChange: (v: boolean | undefined) => void
  yes?: string
  no?: string
}) {
  return (
    <FilterSelect
      label={label}
      value={value === undefined ? undefined : value ? "1" : "0"}
      onValueChange={(v) => onValueChange(v === undefined ? undefined : v === "1")}
      options={[
        { value: "1", label: yes },
        { value: "0", label: no },
      ]}
    />
  )
}
