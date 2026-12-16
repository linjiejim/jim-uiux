import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
// first: picks the language and configures the kit's strings before anything renders
import "./gallery/i18n"
import "@fontsource-variable/inter/opsz.css"
import "./index.css"
import { App } from "./gallery/app"
import { PhoneTabsFrame } from "./gallery/pages/layouts"
import { initStudio } from "./gallery/studio/store"
import { trackFocusModality } from "@/registry/jim/lib/focus-modality"

initStudio()
trackFocusModality()

// ?frame=phone-tabs: a demo that needs a phone-wide window of its own, shown in an iframe on its page
const frame = new URLSearchParams(window.location.search).get("frame")

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {frame === "phone-tabs" ? <PhoneTabsFrame /> : <App />}
  </StrictMode>,
)
