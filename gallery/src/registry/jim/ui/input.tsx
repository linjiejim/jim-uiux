"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { useFieldControl } from "@/registry/jim/ui/field"

/** Under the pointer: it can be typed in, or picked from. */
export const fieldHover = "enabled:not-focus:hover:border-input-hover enabled:not-focus:hover:bg-field-hover"

export const controlClass = cn(
  "w-full min-w-0 rounded-md border border-input bg-background text-body text-foreground",
  "placeholder:text-placeholder",
  "transition-[background-color,border-color,box-shadow] duration-(--duration-fast)",
  "outline-hidden focus:border-ring focus:ring-3 focus:ring-(color:--focus-halo)",
  "aria-invalid:border-destructive aria-invalid:focus:ring-destructive/15",
  "disabled:cursor-not-allowed disabled:bg-sunken disabled:text-faint-foreground",
)

// :read-only also matches buttons, so only text controls get the read-only look.
const readOnlyClass =
  "read-only:bg-sunken read-only:focus:ring-0 not-read-only:enabled:not-focus:hover:border-input-hover not-read-only:enabled:not-focus:hover:bg-field-hover"

/**
 * A box that is one field with more in it than the text: an icon, a button, what goes with a message.
 * The field in it has no edge or fill of its own (`fieldBare`); the box shows the pointer and the focus for it.
 */
export const fieldBox = cn(
  "rounded-md border border-input bg-background",
  "transition-[background-color,border-color,box-shadow] duration-(--duration-fast)",
  "not-focus-within:hover:border-input-hover not-focus-within:hover:bg-field-hover",
  "focus-within:border-ring focus-within:ring-3 focus-within:ring-(color:--focus-halo)",
)
export const fieldBare = "min-w-0 bg-transparent text-foreground outline-hidden placeholder:text-placeholder"

export function Input({ className, type = "text", ...props }: React.ComponentProps<"input">) {
  const field = useFieldControl()
  return (
    <input
      data-slot="input"
      type={type}
      className={cn(controlClass, readOnlyClass, "h-(--control-md) px-2.5", className)}
      {...field}
      {...props}
    />
  )
}

export function Textarea({ className, rows = 3, ...props }: React.ComponentProps<"textarea">) {
  const field = useFieldControl()
  return (
    <textarea
      data-slot="textarea"
      rows={rows}
      className={cn(controlClass, readOnlyClass, "field-sizing-content min-h-20 resize-y px-2.5 py-1.5", className)}
      {...field}
      {...props}
    />
  )
}
