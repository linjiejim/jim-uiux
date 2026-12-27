import * as React from "react"
import type { Start } from "../engine"
import { Phone, type PhoneApp } from "../frame"
import type { Os } from "../platform"
import { ChatHome, ChatSheet, History } from "./chat"
import { LinksSheet, Messages, NameSheet, Packing, Paper, Permission, PickSheet, PlacePage, Saved, SettingsPage, SideMenu, Tabs, TimeSheet, TripPage, Trips, Viewer } from "./pages"
import { DemoStore, type Preset } from "./store"

const routes = {
  trips: Trips,
  saved: Saved,
  messages: Messages,
  settings: SettingsPage,
  trip: TripPage,
  packing: Packing,
  place: PlacePage,
  viewer: Viewer,
  paper: Paper,
  permission: Permission,
  chat: ChatSheet,
  history: History,
  time: TimeSheet,
  rename: NameSheet,
  new: NameSheet,
  pick: PickSheet,
  links: LinksSheet,
} as unknown as PhoneApp["routes"]

/**
 * One phone running the demo app, begun wherever the example needs it: `start` says which page is in
 * front, `preset` what the app holds. From there it is the whole app.
 */
export function DemoPhone({ preset = {}, ...phone }: { preset?: Preset; start?: Start; os?: Os; label: string; caption?: React.ReactNode; height?: number; dark?: boolean; scale?: number }) {
  // one app per phone: the store closes over what this one starts with
  const [app] = React.useState<PhoneApp>(() => ({
    firstTab: "trips",
    Root: preset.home === "chat" ? ChatHome : Tabs,
    Drawer: preset.drawer ? SideMenu : undefined,
    routes,
    Store: ({ children }) => <DemoStore preset={preset}>{children}</DemoStore>,
  }))
  return <Phone app={app} {...phone} />
}
