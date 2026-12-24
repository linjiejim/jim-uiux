import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// Teach tailwind-merge the semantic type scale, otherwise `text-body` and
// `text-muted-foreground` look like the same group and one gets dropped; and the kit's own
// radius and shadow names, so a className can override them.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      radius: ["pill"],
      shadow: ["control", "card", "popover", "overlay"],
    },
    classGroups: {
      "font-size": [
        { text: ["caption", "small", "body", "reading", "heading", "title", "title-lg", "display", "hero"] },
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
