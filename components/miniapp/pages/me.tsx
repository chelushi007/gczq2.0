"use client"

import { Wallet, HandCoins, Receipt, FileText, Building2, Mail, ShieldCheck, Settings } from "lucide-react"
import { REVERSE_LIMIT, invoices, orderStepTitle, yuan, wan } from "@/lib/miniapp-data"
import { ME, orderVisible, useMini, type Route } from "../store"
import { BottomBar, Btn, Card, Cell, Empty, Tag } from "../ui"

export function MeTab() {
  const { has, push, state } = useMini()

  const payCount = state.orders.filter((o) => o.side === "buy" && o.step === 3).length
  const recvCount = state.orders.filter((o) => o.side === "sell" && o.step === 3).length
  const reverseCount = state.reverses.filter((r) => r.status === "待开票").length
  const inviteCount = state.invites.filter((i) => i.status === "待回复").length

  type Item = { label: string; icon: React.ComponentType<{ className?: string }>; route: Route; value?: React.ReactNode }
  const groups: Item[][] = [
    [
      ...(has("finance") && has("purchase")
        ? [{ label: "货款支付", icon: Wallet, route: { name: "payments", side: "buy" } as Route, value: badge(payCount) }]
        : []),
      ...(has("finance") && has("supply")
        ? [{ label: "货款收取", icon: HandCoins, route: { name: "payments", side: "sell" } as Route, value: badge(recvCount) }]
        : []),
      ...(has("finance") ? [{ label: "发票", icon: Receipt, route: { name: "invoices" } as Route }] : []),
      ...(has("finance") && has("purchase")
        ? [{ label: "反向开票", icon: FileText, route: { name: "reverse" } as Route, value: badge(reverseCount) }]
        : []),
    ],
    [
      ...(has("purchase") ? [{ label: "合作基地", icon: Building2, route: { name: "bases" } as Route }] : []),
      ...(has("supply") ? [{ label: "合作邀约", icon: Mail, route: { name: "invites" } as Route, value: badge(inviteCount) }] : []),
    ],
  ].filter((g) => g.length > 0)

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

      {groups.map((g, i) => (
        <Card key={i} className="divide-y divide-border p-0">
          {g.map((it) => (
            <Cell
              key={it.label}
              label={it.label}
              value={it.value}
              icon={<it.icon className="size-4.5 text-primary" />}
              onClick={() => push(it.route)}
            />
          ))}
        </Card>
      ))}

      <Card className="p-0">
        <Cell label="设置" icon={<Settings className="size-4.5 text-muted-foreground" />} />
      </Card>
    </div>
  )
}

function badge(n: number) {
  return n > 0 ? <span className="rounded-full bg-amber-50 px-1.5 text-[12px] font-semibold text-amber-700">{n}</span> : undefined
}

export function PaymentsPage({ side }: { side: "buy" | "sell" }) {
  const { state, has, push } = useMini()
  const list = state.orders.filter((o) => o.side === side && o.step >= 3 && orderVisible(o, has))
  if (!list.length) return <Empty />
  return (
    <div className="flex flex-col gap-2 px-3 py-3">
      {list.map((o) => (
        <Card key={o.id} onClick={() => push({ name: "order", id: o.id })}>
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium">{o.counterpart}</span>
            <Tag>{o.step >= 4 ? (side === "buy" ? "已支付" : "已收款") : side === "buy" ? "待支付" : "待收款"}</Tag>
          </div>
          <div className="mt-2 flex items-end justify-between">
            <span className="text-[12px] text-muted-foreground">
              {o.id} · {orderStepTitle[side][3]}
            </span>
            <span className="text-[15px] font-semibold tabular-nums">{yuan(o.qty * o.unitPrice)}</span>
          </div>
        </Card>
      ))}
    </div>
  )
}

export function InvoicesPage() {
  return (
    <div className="flex flex-col gap-2 px-3 py-3">
      {invoices.map((v) => (
        <Card key={v.id}>
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium">{v.title}</span>
            <Tag>{v.status}</Tag>
          </div>
          <div className="mt-2 flex items-end justify-between">
            <span className="text-[12px] text-muted-foreground">
              {v.type} · {v.date}
            </span>
            <span className="text-[15px] font-semibold tabular-nums">{yuan(v.amount)}</span>
          </div>
        </Card>
      ))}
    </div>
  )
}

export function ReversePage() {
  const { state, dispatch } = useMini()
  return (
    <div className="flex flex-col gap-2 px-3 py-3">
      {state.reverses.map((r) => {
        const after = r.status === "待开票" ? r.used + r.amount : r.used
        const over = r.status === "待开票" && after > REVERSE_LIMIT
        const pct = Math.min(100, Math.round((r.used / REVERSE_LIMIT) * 100))
        return (
          <Card key={r.id}>
            <div className="flex items-center justify-between">
              <span className="text-[14px] font-medium">{r.name}</span>
              <Tag tone={over ? "red" : undefined}>{over ? "超额度" : r.status}</Tag>
            </div>
            <div className="mt-1 text-[12px] text-muted-foreground">{r.orderId}</div>
            <div className="mt-2 flex items-end justify-between text-[12px]">
              <span className="text-muted-foreground">
                年度已用 {wan(r.used)} / {wan(REVERSE_LIMIT)}
              </span>
              <span className="text-[15px] font-semibold tabular-nums text-foreground">{yuan(r.amount)}</span>
            </div>
            <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted">
              <div className={over ? "h-full bg-red-500" : "h-full bg-primary"} style={{ width: `${pct}%` }} />
            </div>
            {r.status === "待开票" && !over && (
              <div className="mt-3 flex justify-end">
                <Btn size="sm" onClick={() => dispatch({ type: "reverse/issue", id: r.id })}>
                  开票
                </Btn>
              </div>
            )}
          </Card>
        )
      })}
    </div>
  )
}

export function BasesPage() {
  const { state } = useMini()
  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto px-3 py-3">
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
      <BottomBar>
        <Btn>邀请基地</Btn>
      </BottomBar>
    </div>
  )
}

export function InvitesPage() {
  const { state, dispatch } = useMini()
  return (
    <div className="flex flex-col gap-2 px-3 py-3">
      {state.invites.map((i) => (
        <Card key={i.id}>
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-medium">{i.mill}</span>
            <Tag>{i.status}</Tag>
          </div>
          <div className="mt-1 text-[12px] text-muted-foreground">
            {i.region} · {i.category} · {i.invitedAt}
          </div>
          {i.status === "待回复" && (
            <div className="mt-3 flex justify-end gap-2">
              <Btn size="sm" variant="ghost" onClick={() => dispatch({ type: "invite/reply", id: i.id, ok: false })}>
                拒绝
              </Btn>
              <Btn size="sm" onClick={() => dispatch({ type: "invite/reply", id: i.id, ok: true })}>
                接受
              </Btn>
            </div>
          )}
        </Card>
      ))}
    </div>
  )
}
