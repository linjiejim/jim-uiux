"use client"

import { RadioGroup as RadioPrimitive } from "radix-ui"
import { cn } from "@/lib/utils"
import { CATEGORICAL, catVar, type Categorical } from "@/registry/jim/lib/categorical"
import { s } from "@/registry/jim/lib/strings"
import { useFieldControl } from "@/registry/jim/ui/field"
import { Tooltip } from "@/registry/jim/ui/tooltip"

/**
 * Pick one colour from a fixed set: a tag or project colour (the nine categorical colours,
 * stored by name — `categoricalOptions()`), a theme preset. One tab stop for the row; arrow
 * keys move and choose. The chosen swatch gets a ring, so the choice never rests on colour
 * alone, and every swatch names itself (tooltip, screen reader). For user data there is no
 * free colour input: store the name.
 */
export function SwatchPicker<T extends string>(props: {
  /** `color` is any CSS colour expression: `catVar("blue")`, `var(--primary)`. */
  options: { value: T; label: string; color: string; disabled?: boolean }[]
  /** Controlled. `undefined` here means "nothing picked". */
  value?: T
  defaultValue?: T
  onValueChange?: (v: T) => void
  size?: "sm" | "md"
  disabled?: boolean
  className?: string
  "aria-label"?: string
}) {
  const { options, value, defaultValue, onValueChange, size = "md", disabled, className, "aria-label": ariaLabel } = props
  const field = useFieldControl()
  return (
    <RadioPrimitive.Root
      // controlled whenever `value` is passed; null = none checked (undefined would go uncontrolled)
      value={"value" in props ? (value ?? null) : undefined}
      defaultValue={defaultValue}
      onValueChange={(v) => onValueChange?.(v as T)}
      disabled={disabled}
      orientation="horizontal"
      aria-label={ariaLabel}
      aria-labelledby={!ariaLabel && field.id ? `${field.id}-label` : undefined}
      aria-describedby={field["aria-describedby"]}
      aria-invalid={field["aria-invalid"]}
      aria-required={field["aria-required"]}
      data-slot="swatch-picker"
      className={cn("flex flex-wrap items-center", size === "sm" ? "gap-2.5" : "gap-3", "pointer-coarse:gap-3", className)}
    >
      {options.map((o) => (
        <Tooltip key={o.value} content={o.label}>
          <RadioPrimitive.Item
            value={o.value}
            disabled={o.disabled}
            aria-label={o.label}
            style={{ background: o.color }}
            className={cn(
              "relative shrink-0 rounded-full transition-shadow duration-(--duration-fast)",
              size === "sm" ? "size-5" : "size-6",
              // a hairline edge so white and near-canvas swatches still read as swatches
              "after:pointer-events-none after:absolute after:inset-0 after:rounded-full after:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_14%,transparent)]",
              // hit area: 44 on touch for both sizes
              size === "sm" ? "before:absolute before:-inset-1.5 pointer-coarse:before:-inset-3" : "before:absolute before:-inset-1.5 pointer-coarse:before:-inset-2.5",
              // aria-checked, not data-state: the Tooltip trigger writes its own data-state onto the swatch
              "aria-checked:ring-2 aria-checked:ring-foreground aria-checked:ring-offset-2 aria-checked:ring-offset-background",
              // focus usually rests on the chosen swatch: its ring goes outside the choice ring, not on top of it
              "aria-checked:focus-visible:outline-offset-[calc(var(--focus-offset)+4px)]",
              "disabled:cursor-not-allowed disabled:opacity-(--disabled-opacity)",
            )}
          />
        </Tooltip>
      ))}
    </RadioPrimitive.Root>
  )
}

/** The nine categorical colours as SwatchPicker options, named from `strings.ts` (`colorName`). */
export function categoricalOptions(labels: Partial<Record<Categorical, string>> = s().colorName) {
  return CATEGORICAL.map((name) => ({ value: name, label: labels[name] ?? name, color: catVar(name) }))
}
