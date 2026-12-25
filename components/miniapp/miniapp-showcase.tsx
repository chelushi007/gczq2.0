"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import type { Perm } from "@/lib/miniapp-data"
import { MiniProvider } from "./store"
import { MiniApp } from "./mini-app"

const PHONE_W = 375
const PHONE_H = 780

const permDefs: { key: Perm; label: string; desc: string }[] = [
  { key: "purchase", label: "采购", desc: "固定价报价确认、确认收货" },
  { key: "supply", label: "供货", desc: "竞价报名、固定价报价、协议报价确认、确认合同、确认对账" },
  { key: "finance", label: "财务", desc: "确认收款、申请开票" },
]

export function MiniAppShowcase() {
  const [perms, setPerms] = useState<Perm[]>(["purchase", "supply", "finance"])
  const permSet = useMemo(() => new Set(perms), [perms])
  const permKey = [...perms].sort().join(",")

  const stageRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const h = entry.contentRect.height - 32
      const w = entry.contentRect.width - 32
      setScale(Math.min(0.92, h / (PHONE_H + 24), w / (PHONE_W + 24)))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const toggle = (p: Perm, on: boolean) => setPerms((s) => (on ? [...s, p] : s.filter((x) => x !== p)))

  return (
    <div className="flex h-[calc(100dvh-7rem)] min-h-[560px] gap-6">
      <div ref={stageRef} className="flex flex-1 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/40">
        <div style={{ width: (PHONE_W + 24) * scale, height: (PHONE_H + 24) * scale }}>
          <div
            className="origin-top-left rounded-[48px] bg-foreground p-3 shadow-xl"
            style={{ width: PHONE_W + 24, height: PHONE_H + 24, transform: `scale(${scale})` }}
          >
            <div className="h-full overflow-hidden rounded-[38px]">
              <MiniProvider key={permKey} perms={permSet}>
                <MiniApp />
              </MiniProvider>
            </div>
          </div>
        </div>
      </div>

      <aside className="flex w-64 shrink-0 flex-col gap-4">
        <div className="rounded-lg border border-border bg-card">
          <div className="border-b border-border px-4 py-3 text-sm font-semibold">账号权限</div>
          <ul className="divide-y divide-border">
            {permDefs.map((p) => (
              <li key={p.key} className="flex items-start gap-3 px-4 py-3">
                <div className="flex flex-1 flex-col gap-0.5">
                  <label htmlFor={`perm-${p.key}`} className="text-sm font-medium text-foreground">
                    {p.label}
                  </label>
                  <span className="text-xs leading-relaxed text-muted-foreground">{p.desc}</span>
                </div>
                <button
                  id={`perm-${p.key}`}
                  role="switch"
                  aria-checked={permSet.has(p.key)}
                  onClick={() => toggle(p.key, !permSet.has(p.key))}
                  className={cn(
                    "relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition-colors",
                    permSet.has(p.key) ? "bg-primary" : "bg-border",
                  )}
                >
                  <span
                    className={cn(
                      "absolute left-0 top-0.5 size-4 rounded-full bg-card shadow transition-transform",
                      permSet.has(p.key) ? "translate-x-4.5" : "translate-x-0.5",
                    )}
                  />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-border bg-card px-4 py-3">
          <div className="mb-2 text-sm font-semibold">数据范围</div>
          <dl className="flex flex-col gap-2 text-xs">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">我发布的</dt>
              <dd className="text-foreground">采购</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">我参与的 / 可参与</dt>
              <dd className="text-foreground">供货</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">采购单 / 供货单</dt>
              <dd className="text-right text-foreground">对应业务 + 财务</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">回收商机</dt>
              <dd className="text-foreground">公开</dd>
            </div>
          </dl>
        </div>
      </aside>
    </div>
  )
}
