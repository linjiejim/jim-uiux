import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
// first: picks the language and configures the kit's strings before anything renders
import "./gallery/i18n"
import "@fontsource-variable/inter/opsz.css"
import "./index.css"
import { App } from "./gallery/app"
import { ArticleFrame } from "./gallery/pages/article"
import { PhoneTabsFrame, SidePanelFrame } from "./gallery/pages/layouts"
import { SkinFrame, dressForSkin } from "./gallery/pages/skins"
import { initStudio } from "./gallery/studio/store"
import { trackFocusModality } from "@/registry/jim/lib/focus-modality"

// ?frame=…: a demo that needs a window of its own (a phone's width, another skin), shown in an iframe on its page
const query = new URLSearchParams(window.location.search)
const frame = query.get("frame")

// a skin's frame wears that skin alone, not the visitor's own studio settings
if (frame === "skin") dressForSkin(query.get("skin") ?? "", query.get("dark") === "1")
else initStudio()
trackFocusModality()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {frame === "phone-tabs" ? (
      <PhoneTabsFrame />
    ) : frame === "side-panel" ? (
      <SidePanelFrame />
    ) : frame === "article" ? (
      <ArticleFrame />
    ) : frame === "skin" ? (
      <SkinFrame />
    ) : (
      <App />
    )}
  </StrictMode>,
)
