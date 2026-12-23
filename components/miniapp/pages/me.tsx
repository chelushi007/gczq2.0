"use client"

import { Receipt, Building2, ShieldCheck, Settings } from "lucide-react"
import { yuan } from "@/lib/miniapp-data"
import { ME, orderVisible, useMini, type Route } from "../store"
import { Card, Cell, Empty, Tag } from "../ui"

export function MeTab() {
  const { has, push } = useMini()

  type Item = { label: string; icon: React.ComponentType<{ className?: string }>; route: Route }
  const items: Item[] = [
    ...(has("finance") ? [{ label: "发票", icon: Receipt, route: { name: "invoices" } as Route }] : []),
    ...(has("purchase") ? [{ label: "合作基地", icon: Building2, route: { name: "bases" } as Route }] : []),
  ]

  return (
    <div className="flex flex-col gap-3 px-3 pt-3">
      <Card className="flex items-center gap-3 p-4">
        <span className="flex size-12 items-center justify-center rounded-full bg-primary text-[18px] font-semibold text-primary-foreground">
          演
        </span>
        <div className="flex flex-1 flex-col">
          <span className="text-[16px] font-semibold">{ME}</span>
          <span className="mt-0.5 flex items-center gap-1 text-[12px] text-muted-foreground">
            <ShieldCheck className="size-3.5 text-primary" />
            已认证企业 · 李明
          </span>
        </div>
      </Card>

      {items.length > 0 && (
        <Card className="divide-y divide-border p-0">
          {items.map((it) => (
            <Cell key={it.label} label={it.label} icon={<it.icon className="size-4.5 text-primary" />} onClick={() => push(it.route)} />
          ))}
        </Card>
      )}

      <Card className="p-0">
        <Cell label="设置" icon={<Settings className="size-4.5 text-muted-foreground" />} />
      </Card>
    </div>
  )
}

export function InvoicesPage() {
  const { state, has, push } = useMini()
  const list = state.orders.filter((o) => o.invoice && orderVisible(o, has))
  if (!list.length) return <Empty />
  return (
    <div className="flex flex-col gap-2 px-3 py-3">
      {list.map((o) => (
        <Card key={o.id} onClick={() => push({ name: "order", id: o.id })}>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[13px] font-medium">{o.side === "buy" ? o.counterpart : o.invoice!.title}</span>
            <Tag>{o.invoice!.state}</Tag>
          </div>
          <div className="mt-2 flex items-end justify-between">
            <span className="text-[12px] text-muted-foreground">
              {o.side === "buy" ? "进项" : "销项"} · {o.invoice!.type} · {o.invoice!.appliedAt}
            </span>
            <span className="text-[15px] font-semibold tabular-nums">{yuan(o.payment?.amount ?? o.qty * o.unitPrice)}</span>
          </div>
        </Card>
      ))}
    </div>
  )
}

export function BasesPage() {
  const { state } = useMini()
  return (
    <div className="flex flex-col gap-2 px-3 py-3">
      {state.bases.map((b) => (
        <Card key={b.id}>
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-medium">{b.name}</span>
            <Tag>{b.status}</Tag>
          </div>
          <div className="mt-1 text-[12px] text-muted-foreground">
            {b.region} · {b.category}
          </div>
        </Card>
      ))}
    </div>
  )
}
