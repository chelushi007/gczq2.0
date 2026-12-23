"use client"

import { Search, Gavel, Tag as TagIcon, FileSignature, ClipboardList, ChevronRight } from "lucide-react"
import type { BizMode } from "@/lib/miniapp-data"
import { canQuoteFixed, canSignup, useMini, useTodos } from "../store"
import { Card, SectionTitle, Tag, Price } from "../ui"

const PREVIEW = 3

export function HomeTab() {
  const { state, has, push, setTab, setBizMode, setOrderFilter } = useMini()
  const todos = useTodos()

  const openBiz = (m: BizMode) => {
    setBizMode(m)
    setTab("biz")
  }

  const entries = [
    { label: "竞价回收", icon: Gavel, go: () => openBiz("bid") },
    { label: "固定价回收", icon: TagIcon, go: () => openBiz("fixed") },
    { label: "协议回收", icon: FileSignature, go: () => openBiz("agreement") },
    { label: "订单", icon: ClipboardList, go: () => (setOrderFilter("doing"), setTab("orders")) },
  ]

  const bidOpps = state.bids
    .filter((b) => b.relation !== "mine" && b.stage !== "审核中")
    .map((b) => {
      const can = canSignup(b, has)
      const tag = can ? "可报名" : b.my?.result ?? (b.relation === "joined" && b.stage === "报名中" ? "已报名" : b.stage)
      return { b, can, tag }
    })
    .sort((x, y) => Number(y.can) - Number(x.can))

  const fixedOpps = state.fixeds
    .filter((f) => f.relation !== "mine" && f.stage !== "审核中")
    .map((f) => {
      const can = canQuoteFixed(f, has)
      const tag = can ? "可报价" : f.my ? `报价${f.my.status}` : f.stage
      return { f, can, tag }
    })
    .sort((x, y) => Number(y.can) - Number(x.can))

  const showOpps = has("supply")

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
                      if (t.go.mode) setBizMode(t.go.mode)
                      if (t.go.filter) setOrderFilter(t.go.filter)
                      setTab(t.go.tab)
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

        {showOpps && bidOpps.length > 0 && (
          <section>
            <SectionTitle extra={<More onClick={() => openBiz("bid")} />}>竞价商机</SectionTitle>
            <div className="flex flex-col gap-2">
              {bidOpps.slice(0, PREVIEW).map(({ b, can, tag }) => (
                <Card key={b.id} onClick={() => push({ name: "bid", id: b.id })}>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[14px] font-medium text-foreground">{b.title}</span>
                    <Tag tone={can ? "blue" : tag === "已报名" ? "green" : undefined}>{tag}</Tag>
                  </div>
                  <div className="mt-1 text-[12px] text-muted-foreground">
                    {b.mill} · {b.region}
                  </div>
                  <div className="mt-2.5 flex items-end justify-between">
                    <span className="flex flex-col gap-0.5">
                      <span className="text-[11px] text-muted-foreground">起拍价</span>
                      <Price value={b.basePrice} className="text-[17px] text-foreground" />
                    </span>
                    <span className="text-[12px] text-muted-foreground">
                      {b.qty} 吨 · {b.stage === "报名中" ? `报名截止 ${b.signupEnd}` : `竞价 ${b.bidStart}`}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        )}

        {showOpps && fixedOpps.length > 0 && (
          <section>
            <SectionTitle extra={<More onClick={() => openBiz("fixed")} />}>固定价商机</SectionTitle>
            <div className="flex flex-col gap-2">
              {fixedOpps.slice(0, PREVIEW).map(({ f, can, tag }) => (
                <Card key={f.id} onClick={() => push({ name: "fixed", id: f.id })}>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[14px] font-medium text-foreground">{f.title}</span>
                    <Tag tone={can ? "blue" : undefined}>{tag}</Tag>
                  </div>
                  <div className="mt-1 text-[12px] text-muted-foreground">
                    {f.mill} · {f.region}
                  </div>
                  <div className="mt-2.5 flex items-end justify-between">
                    <span className="flex flex-col gap-0.5">
                      <span className="text-[11px] text-muted-foreground">收购价</span>
                      <Price value={f.price} className="text-[17px] text-foreground" />
                    </span>
                    <span className="text-[12px] text-muted-foreground">
                      剩余 {f.planQty - f.takenQty} 吨 · 至 {f.validUntil}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

function More({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center text-[12px] text-muted-foreground active:opacity-60">
      更多
      <ChevronRight className="size-3.5" />
    </button>
  )
}
