// Test-only Vite entry: put real triggers where they don't naturally occur in the gallery.
import { StrictMode, useState } from "react"
import { createRoot } from "react-dom/client"
import { Copy } from "lucide-react"
import { Button, IconButton } from "@/registry/jim/ui/button"
import { ConfirmDialog } from "@/registry/jim/ui/confirm-dialog"
import { Dialog, DialogBody, DialogContent, DialogHeader, DialogTrigger } from "@/registry/jim/ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/jim/ui/popover"
import { Select } from "@/registry/jim/ui/select"
import { Tooltip } from "@/registry/jim/ui/tooltip"
import "@/index.css"

const longName = "复制项目编号 · 日本語版 · ProjectArchive_InternationalWorkspace_2026_ReleaseCandidate_1025_Final"
const options = Array.from({ length: 8 }, (_, i) => ({ value: String(i), label: i === 1 ? longName : `项目 ${i + 1}` }))

function Cases() {
  const [confirming, setConfirming] = useState(false)
  const [panel, setPanel] = useState<HTMLDivElement | null>(null)
  return (
    <main className="mx-auto flex max-w-72 flex-col gap-4 pt-16">
      {(["top", "bottom", "left", "right"] as const).map((side) => (
        <Tooltip key={side} content={longName} side={side}>
          <button style={{ position: "fixed", [side]: 2, [{ top: "right", bottom: "left", left: "top", right: "bottom" }[side]]: 2 }}>
            {side}
          </button>
        </Tooltip>
      ))}
      <Tooltip content={longName} side="right">
        <Button>宽触发器</Button>
      </Tooltip>
      <Dialog>
        <DialogTrigger asChild><Button>查看项目</Button></DialogTrigger>
        <DialogContent fixed className="overflow-hidden">
          <DialogHeader title="项目详情" />
          <DialogBody ref={setPanel} data-testid="scroll">
            <div className="flex justify-end">
              <IconButton label="默认" tooltip={longName}><Copy /></IconButton>
              <IconButton label="限制" tooltip={longName} tooltipBoundary={panel}><Copy /></IconButton>
            </div>
            <Popover>
              <PopoverTrigger asChild><Button>摘要</Button></PopoverTrigger>
              <PopoverContent aria-label="项目摘要">
                <Button>返回</Button>
                <IconButton label="复制摘要"><Copy /></IconButton>
              </PopoverContent>
            </Popover>
            <div style={{ height: 900 }} />
          </DialogBody>
        </DialogContent>
      </Dialog>
      <Button onClick={() => setConfirming(true)}>删除项目</Button>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="删除项目？"
        description={longName.repeat(5)}
        confirmLabel="删除项目"
        onConfirm={() => setConfirming(false)}
      />
      <Select aria-label="工作区" options={options} />
      <Popover>
        <PopoverTrigger asChild><Button>所有项目</Button></PopoverTrigger>
        <PopoverContent aria-label="所有项目">
          {options.map((o) => <p key={o.value}>{o.label}</p>)}
          <Button>新建项目</Button>
        </PopoverContent>
      </Popover>
    </main>
  )
}

createRoot(document.getElementById("root")!).render(<StrictMode><Cases /></StrictMode>)
