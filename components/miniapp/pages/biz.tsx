"use client"

import { useState } from "react"
import type { BizMode, Relation } from "@/lib/miniapp-data"
import { canQuoteFixed, canSee, canSignup, lowestQuote, myBidRank, useMini } from "../store"
import { Card, Chips, Empty, Price, Segmented, Tag } from "../ui"

type Scope = "all" | "mine" | "joined" | "open"

export function BizTab() {
  const { has, bizMode, setBizMode } = useMini()
  const [scope, setScope] = useState<Scope>("all")

  const scopes: { key: Scope; label: string }[] = [{ key: "all", label: "全部" }]
  if (has("purchase")) scopes.push({ key: "mine", label: "我发布的" })
  if (has("supply")) {
    scopes.push({ key: "joined", label: bizMode === "agreement" ? "我接收的" : "我参与的" })
    if (bizMode !== "agreement") scopes.push({ key: "open", label: "可参与" })
  }
  const effectiveScope = scopes.some((s) => s.key === scope) ? scope : "all"

  const match = (rel: Relation) => canSee(has, rel) && (effectiveScope === "all" || rel === effectiveScope)

  return (
    <div className="flex flex-col gap-3 px-3 pt-2">
      <Segmented<BizMode>
        items={[
          { key: "bid", label: "竞价" },
          { key: "fixed", label: "固定价" },
          { key: "agreement", label: "协议" },
        ]}
        value={bizMode}
        onChange={setBizMode}
      />

      {scopes.length > 2 && <Chips items={scopes} value={effectiveScope} onChange={setScope} />}

      {bizMode === "bid" && <BidList match={match} />}
      {bizMode === "fixed" && <FixedList match={match} />}
      {bizMode === "agreement" && <AgreementList match={match} />}
    </div>
  )
}

function BidList({ match }: { match: (r: Relation) => boolean }) {
  const { state, has, push } = useMini()
  const list = state.bids.filter((b) => match(b.relation))
  if (!list.length) return <Empty />
  return (
    <div className="flex flex-col gap-2 pb-4">
      {list.map((b) => {
        const mine = b.relation === "mine"
        const low = lowestQuote(b)
        const rank = myBidRank(b)
        const tag = b.my?.result ?? (b.relation === "joined" && b.stage === "报名中" ? "已报名" : b.stage)
        return (
          <Card key={b.id} onClick={() => push({ name: "bid", id: b.id })}>
            <div className="flex items-start justify-between gap-2">
              <span className="text-[14px] font-medium">{b.title}</span>
              <Tag tone={tag === "已报名" ? "green" : undefined}>{tag}</Tag>
            </div>
            <div className="mt-1 text-[12px] text-muted-foreground">
              {mine ? b.region : `${b.mill} · ${b.region}`} · {b.category} {b.qty}吨
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-2 border-t border-border pt-2.5 text-[12px]">
              <Metric k="起拍价" v={b.basePrice.toLocaleString("en-US")} />
              {mine ? (
                <>
                  <Metric k="最低报价" v={low ? low.toLocaleString("en-US") : "—"} strong />
                  <Metric k="报名" v={`${b.signups.length} 家`} />
                </>
              ) : b.relation === "open" ? (
                <>
                  <Metric k="报名截止" v={b.signupEnd} />
                  <div className="flex items-end justify-end">
                    {canSignup(b, has) && (
                      <span className="flex h-7 items-center rounded-full bg-primary px-3 text-[12px] font-medium text-primary-foreground">
                        报名
                      </span>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <Metric k="我的报价" v={b.my?.price ? b.my.price.toLocaleString("en-US") : "—"} strong />
                  <Metric k="排名" v={rank ? `第 ${rank}` : "—"} />
                </>
              )}
            </div>
          </Card>
        )
      })}
    </div>
  )
}

function Metric({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-muted-foreground">{k}</span>
      <span className={strong ? "font-semibold tabular-nums text-primary" : "tabular-nums text-foreground"}>{v}</span>
    </div>
  )
}

function FixedList({ match }: { match: (r: Relation) => boolean }) {
  const { state, has, push } = useMini()
  const list = state.fixeds.filter((f) => match(f.relation))
  if (!list.length) return <Empty />
  return (
    <div className="flex flex-col gap-2 pb-4">
      {list.map((f) => {
        const mine = f.relation === "mine"
        const pct = Math.round((f.takenQty / f.planQty) * 100)
        const pending = f.quotes.filter((q) => q.status === "待确认").length
        return (
          <Card key={f.id} onClick={() => push({ name: "fixed", id: f.id })}>
            <div className="flex items-start justify-between gap-2">
              <span className="text-[14px] font-medium">{f.title}</span>
              <Tag>{f.my?.status ?? f.stage}</Tag>
            </div>
            <div className="mt-1 text-[12px] text-muted-foreground">
              {mine ? f.region : `${f.mill} · ${f.region}`} · {f.category} · 至 {f.validUntil}
            </div>
            <div className="mt-2.5 flex items-end justify-between">
              <Price value={f.price} className="text-[17px]" />
              <span className="text-[12px] text-muted-foreground">
                {mine && pending > 0 ? (
                  <span className="font-medium text-amber-700">{pending} 条报价待确认</span>
                ) : canQuoteFixed(f, has) ? (
                  <span className="flex h-7 items-center rounded-full bg-primary px-3 text-[12px] font-medium text-primary-foreground">
                    报价
                  </span>
                ) : f.my ? (
                  `我的报量 ${f.my.qty} 吨`
                ) : (
                  `${f.takenQty}/${f.planQty} 吨`
                )}
              </span>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
            </div>
          </Card>
        )
      })}
    </div>
  )
}

function AgreementList({ match }: { match: (r: Relation) => boolean }) {
  const { state, push } = useMini()
  const list = state.agreements.filter((g) => match(g.relation))
  if (!list.length) return <Empty />
  return (
    <div className="flex flex-col gap-2 pb-4">
      {list.map((g) => {
        const mine = g.relation === "mine"
        const confirmed = g.suppliers.filter((s) => s.state === "已确认").length
        return (
          <Card key={g.id} onClick={() => push({ name: "agreement", id: g.id })}>
            <div className="flex items-start justify-between gap-2">
              <span className="text-[14px] font-medium">{g.title}</span>
              <Tag>{mine ? (confirmed === g.suppliers.length ? "已确认" : "待确认") : g.myState}</Tag>
            </div>
            <div className="mt-1 text-[12px] text-muted-foreground">
              {mine ? g.suppliers.map((s) => s.name).join("、") : g.mill}
            </div>
            <div className="mt-2.5 flex items-center justify-between border-t border-border pt-2.5 text-[12px]">
              <span className="text-foreground">
                {g.category} {g.qty}吨 · {g.price}
              </span>
              <span className="text-muted-foreground">{mine ? `${confirmed}/${g.suppliers.length} 确认` : `交付 ${g.deliverBy}`}</span>
            </div>
          </Card>
        )
      })}
    </div>
  )
}
