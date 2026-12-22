"use client"

import { Search, Gavel, Tag as TagIcon, FileSignature, ClipboardList, ChevronRight } from "lucide-react"
import { useMini, useTodos } from "../store"
import { Card, SectionTitle, Tag, Price } from "../ui"

export function HomeTab() {
  const { state, push, setTab, setBizMode } = useMini()
  const todos = useTodos()

  const entries = [
    { label: "竞价回收", icon: Gavel, go: () => (setBizMode("bid"), setTab("biz")) },
    { label: "固定价回收", icon: TagIcon, go: () => (setBizMode("fixed"), setTab("biz")) },
    { label: "协议回收", icon: FileSignature, go: () => (setBizMode("agreement"), setTab("biz")) },
    { label: "订单", icon: ClipboardList, go: () => setTab("orders") },
  ]

  const market = [
    ...state.bids
      .filter((b) => b.relation !== "mine" && (b.stage === "报名中" || b.stage === "竞价中"))
      .map((b) => ({ kind: "bid" as const, id: b.id, title: b.title, mill: b.mill, region: b.region, qty: b.qty, price: b.basePrice, label: "竞价" })),
    ...state.fixeds
      .filter((f) => f.relation !== "mine" && f.stage === "挂单中")
      .map((f) => ({ kind: "fixed" as const, id: f.id, title: f.title, mill: f.mill, region: f.region, qty: f.planQty - f.takenQty, price: f.price, label: "一口价" })),
  ]

  return (
    <div className="flex flex-col">
      <div className="bg-primary px-4 pb-10 pt-1">
        <div className="flex h-9 items-center gap-2 rounded-full bg-card px-3.5 text-[13px] text-muted-foreground">
          <Search className="size-4" />
          搜索品类 / 钢厂 / 单号
        </div>
      </div>

      <div className="-mt-7 flex flex-col gap-3 px-3">
        <Card className="grid grid-cols-4 gap-1 py-4">
          {entries.map((e) => (
            <button key={e.label} onClick={e.go} className="flex flex-col items-center gap-2">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <e.icon className="size-5" />
              </span>
              <span className="text-[12px] text-foreground">{e.label}</span>
            </button>
          ))}
        </Card>

        {todos.length > 0 && (
          <Card className="p-0">
            <div className="px-3.5 pb-1 pt-3 text-[14px] font-semibold">待办</div>
            <ul className="divide-y divide-border">
              {todos.map((t) => (
                <li key={t.key}>
                  <button
                    onClick={() => {
                      if ("tab" in t.go) {
                        if (t.go.mode) setBizMode(t.go.mode)
                        setTab(t.go.tab)
                      } else push(t.go)
                    }}
                    className="flex w-full items-center gap-3 px-3.5 py-3 text-left active:bg-muted/60"
                  >
                    <span className="flex-1 text-[13px] text-foreground">{t.label}</span>
                    <span className="min-w-5 rounded-full bg-amber-50 px-1.5 text-center text-[12px] font-semibold tabular-nums text-amber-700">
                      {t.count}
                    </span>
                    <ChevronRight className="size-4 text-muted-foreground/60" />
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        )}

        <div>
          <SectionTitle>回收商机</SectionTitle>
          <div className="flex flex-col gap-2">
            {market.map((m) => (
              <Card key={m.id} onClick={() => push({ name: m.kind, id: m.id })}>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[14px] font-medium text-foreground">{m.title}</span>
                  <Tag tone={m.kind === "bid" ? "blue" : "gray"}>{m.label}</Tag>
                </div>
                <div className="mt-1 text-[12px] text-muted-foreground">
                  {m.mill} · {m.region}
                </div>
                <div className="mt-2.5 flex items-end justify-between">
                  <Price value={m.price} className="text-[17px] text-foreground" />
                  <span className="text-[12px] text-muted-foreground">{m.qty} 吨</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
