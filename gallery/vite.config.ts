import { execSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { defineConfig, type Plugin } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

const { version } = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, "package.json"), "utf8"))

function commit() {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA
  try {
    return execSync("git rev-parse HEAD", { encoding: "utf8" }).trim()
  } catch {
    return "unknown"
  }
}

// /version.json says which build is live, so a missed deploy shows at a glance.
const versionFile = (): Plugin => ({
  name: "jim-uiux-version",
  apply: "build",
  generateBundle() {
    this.emitFile({ type: "asset", fileName: "version.json", source: JSON.stringify({ version, commit: commit() }) + "\n" })
  },
})

/**
 * Cloudflare Web Analytics. CF_WEB_ANALYTICS ("domain=token", several joined by commas) is a
 * repository variable only the deploy build reads, so forks, local builds and previews ship no
 * beacon. The token is public (every page carries it): a variable, not a secret. The beacon loads
 * only on that domain or its subdomains.
 */
function cfWebAnalytics(spec = process.env.CF_WEB_ANALYTICS?.trim()): Plugin {
  const sites: Record<string, string> = {}
  for (const entry of spec ? spec.split(",") : []) {
    const [domain = "", token = ""] = entry.trim().split("=")
    if (!/^[a-z0-9.-]+$/.test(domain) || !/^[0-9a-f]{32}$/.test(token)) throw new Error(`CF_WEB_ANALYTICS: bad entry "${entry}"`)
    sites[domain] = token
  }
  const loader = `(function(m,h){for(var d in m)if(h===d||h.endsWith("."+d)){var s=document.createElement("script");s.defer=true;s.src="https://static.cloudflareinsights.com/beacon.min.js";s.setAttribute("data-cf-beacon",JSON.stringify({token:m[d]}));document.head.appendChild(s);return}})(${JSON.stringify(sites)},location.hostname)`
  return {
    name: "cf-web-analytics",
    apply: "build",
    transformIndexHtml: () => (Object.keys(sites).length ? [{ tag: "script", children: loader, injectTo: "head" }] : []),
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), versionFile(), cfWebAnalytics()],
  define: {
    __JIM_UIUX_VERSION__: JSON.stringify(version),
    __JIM_UIUX_COMMIT__: JSON.stringify(commit()),
    // the release notes the gallery shows (Chinese, English), from the repo root (outside Vite's root)
    __JIM_UIUX_CHANGELOG__: JSON.stringify(fs.readFileSync(path.resolve(import.meta.dirname, "../CHANGELOG.md"), "utf8")),
    __JIM_UIUX_CHANGELOG_EN__: JSON.stringify(fs.readFileSync(path.resolve(import.meta.dirname, "../CHANGELOG.en.md"), "utf8")),
  },
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  // the mobile pages show the docs' own screenshots (references/mobile/images), outside Vite's root
  server: { port: 5188, fs: { allow: [".."] } },
})
