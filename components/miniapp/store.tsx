"use client"

import { createContext, useContext, useMemo, useReducer, useState } from "react"
import {
  agreements,
  bases,
  bids,
  fixeds,
  invites,
  orders,
  reverses,
  ME,
  type BizMode,
  type MAgreement,
  type MBase,
  type MBid,
  type MFixed,
  type MInvite,
  type MOrder,
  type MReverse,
  type Perm,
} from "@/lib/miniapp-data"

export type Tab = "home" | "biz" | "orders" | "me"
export type Route =
  | { name: "bid"; id: string }
  | { name: "fixed"; id: string }
  | { name: "agreement"; id: string }
  | { name: "order"; id: string }
  | { name: "publish"; mode: BizMode }
  | { name: "payments"; side: "buy" | "sell" }
  | { name: "invoices" }
  | { name: "reverse" }
  | { name: "bases" }
  | { name: "invites" }

interface State {
  bids: MBid[]
  fixeds: MFixed[]
  agreements: MAgreement[]
  orders: MOrder[]
  bases: MBase[]
  invites: MInvite[]
  reverses: MReverse[]
}

type Action =
  | { type: "bid/signup"; id: string }
  | { type: "bid/deposit"; id: string }
  | { type: "bid/price"; id: string; price: number }
  | { type: "bid/review"; id: string; name: string; ok: boolean }
  | { type: "bid/award"; id: string; name: string }
  | { type: "bid/withdraw"; id: string }
  | { type: "fixed/quote"; id: string; qty: number }
  | { type: "fixed/review"; id: string; name: string; ok: boolean }
  | { type: "fixed/off"; id: string }
  | { type: "agreement/confirm"; id: string; ok: boolean }
  | { type: "order/advance"; id: string }
  | { type: "invite/reply"; id: string; ok: boolean }
  | { type: "reverse/issue"; id: string }
  | { type: "publish/bid"; item: MBid }
  | { type: "publish/fixed"; item: MFixed }
  | { type: "publish/agreement"; item: MAgreement }

function mapById<T extends { id: string }>(list: T[], id: string, fn: (t: T) => T) {
  return list.map((t) => (t.id === id ? fn(t) : t))
}

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "bid/signup":
      return {
        ...s,
        bids: mapById(s.bids, a.id, (b) => ({
          ...b,
          relation: "joined",
          my: { signup: "通过", deposit: b.my?.deposit ?? "未缴" },
        })),
      }
    case "bid/deposit":
      return { ...s, bids: mapById(s.bids, a.id, (b) => ({ ...b, my: { ...b.my!, deposit: "已缴" } })) }
    case "bid/price":
      return { ...s, bids: mapById(s.bids, a.id, (b) => ({ ...b, my: { ...b.my!, price: a.price } })) }
    case "bid/review":
      return {
        ...s,
        bids: mapById(s.bids, a.id, (b) => ({
          ...b,
          signups: b.signups.map((x) => (x.name === a.name ? { ...x, status: a.ok ? "通过" : "驳回" } : x)),
        })),
      }
    case "bid/award":
      return { ...s, bids: mapById(s.bids, a.id, (b) => ({ ...b, stage: "已成交", winner: a.name })) }
    case "bid/withdraw":
      return { ...s, bids: s.bids.filter((b) => b.id !== a.id) }
    case "fixed/quote":
      return {
        ...s,
        fixeds: mapById(s.fixeds, a.id, (f) => ({ ...f, relation: "joined", my: { qty: a.qty, status: "待确认" } })),
      }
    case "fixed/review":
      return {
        ...s,
        fixeds: mapById(s.fixeds, a.id, (f) => {
          const q = f.quotes.find((x) => x.name === a.name)
          return {
            ...f,
            takenQty: a.ok && q ? f.takenQty + q.qty : f.takenQty,
            quotes: f.quotes.map((x) => (x.name === a.name ? { ...x, status: a.ok ? "已确认" : "已拒绝" } : x)),
          }
        }),
      }
    case "fixed/off":
      return { ...s, fixeds: mapById(s.fixeds, a.id, (f) => ({ ...f, stage: "已下架" })) }
    case "agreement/confirm":
      return {
        ...s,
        agreements: mapById(s.agreements, a.id, (g) => ({ ...g, myState: a.ok ? "已确认" : "已拒绝" })),
      }
    case "order/advance":
      return {
        ...s,
        orders: mapById(s.orders, a.id, (o) => ({
          ...o,
          step: Math.min(o.step + 1, 4),
          delivered: o.step === 1 ? o.qty : o.delivered,
        })),
      }
    case "invite/reply":
      return {
        ...s,
        invites: mapById(s.invites, a.id, (i) => ({ ...i, status: a.ok ? "已接受" : "已拒绝" })),
      }
    case "reverse/issue":
      return {
        ...s,
        reverses: mapById(s.reverses, a.id, (r) => ({ ...r, status: "已开票", used: r.used + r.amount })),
      }
    case "publish/bid":
      return { ...s, bids: [a.item, ...s.bids] }
    case "publish/fixed":
      return { ...s, fixeds: [a.item, ...s.fixeds] }
    case "publish/agreement":
      return { ...s, agreements: [a.item, ...s.agreements] }
  }
}

interface Ctx {
  perms: Set<Perm>
  has: (p: Perm) => boolean
  tab: Tab
  setTab: (t: Tab) => void
  bizMode: BizMode
  setBizMode: (m: BizMode) => void
  stack: Route[]
  push: (r: Route) => void
  pop: () => void
  state: State
  dispatch: (a: Action) => void
}

const MiniCtx = createContext<Ctx | null>(null)

export function MiniProvider({ perms, children }: { perms: Set<Perm>; children: React.ReactNode }) {
  const [tab, setTabState] = useState<Tab>("home")
  const [bizMode, setBizMode] = useState<BizMode>("bid")
  const [stack, setStack] = useState<Route[]>([])
  const [state, dispatch] = useReducer(reducer, { bids, fixeds, agreements, orders, bases, invites, reverses })

  const value = useMemo<Ctx>(
    () => ({
      perms,
      has: (p) => perms.has(p),
      tab,
      setTab: (t) => {
        setStack([])
        setTabState(t)
      },
      bizMode,
      setBizMode,
      stack,
      push: (r) => setStack((s) => [...s, r]),
      pop: () => setStack((s) => s.slice(0, -1)),
      state,
      dispatch,
    }),
    [perms, tab, bizMode, stack, state],
  )

  return <MiniCtx.Provider value={value}>{children}</MiniCtx.Provider>
}

export function useMini() {
  const c = useContext(MiniCtx)
  if (!c) throw new Error("useMini must be used within MiniProvider")
  return c
}

/* -------- 按权限过滤的数据视图 -------- */
// 采购权限可见「我发布的」，供货权限可见「我参与的」与「可参与的」
export function canSee(has: (p: Perm) => boolean, relation: "mine" | "joined" | "open") {
  return relation === "mine" ? has("purchase") : has("supply")
}

export function myBidRank(b: MBid) {
  if (!b.my?.price) return null
  return 1 + b.quotes.filter((q) => q.price < b.my!.price!).length
}

export function lowestQuote(b: MBid) {
  const all = b.quotes.map((q) => q.price)
  if (b.relation !== "mine" && b.my?.price) all.push(b.my.price)
  return all.length ? Math.min(...all) : null
}

export function useTodos() {
  const { has, state } = useMini()
  const items: { key: string; label: string; count: number; go: Route | { tab: Tab; mode?: BizMode } }[] = []

  if (has("purchase")) {
    const pendingSignup = state.bids
      .filter((b) => b.relation === "mine")
      .reduce((n, b) => n + b.signups.filter((x) => x.status === "待审").length, 0)
    const toAward = state.bids.filter((b) => b.relation === "mine" && b.stage === "待定标").length
    const fixedQuotes = state.fixeds
      .filter((f) => f.relation === "mine")
      .reduce((n, f) => n + f.quotes.filter((q) => q.status === "待确认").length, 0)
    items.push(
      { key: "signup", label: "报名待审核", count: pendingSignup, go: { tab: "biz", mode: "bid" } },
      { key: "award", label: "竞价待定标", count: toAward, go: { tab: "biz", mode: "bid" } },
      { key: "fq", label: "一口价报价待确认", count: fixedQuotes, go: { tab: "biz", mode: "fixed" } },
    )
  }
  if (has("supply")) {
    const deposit = has("finance")
      ? state.bids.filter((b) => b.relation === "joined" && b.my?.deposit === "未缴").length
      : 0
    const bidding = state.bids.filter((b) => b.relation === "joined" && b.stage === "竞价中").length
    const agree = state.agreements.filter((g) => g.relation === "joined" && g.myState === "待确认").length
    items.push(
      { key: "dep", label: "保证金待缴纳", count: deposit, go: { tab: "biz", mode: "bid" } },
      { key: "bidding", label: "竞价进行中", count: bidding, go: { tab: "biz", mode: "bid" } },
      { key: "agree", label: "协议单待确认", count: agree, go: { tab: "biz", mode: "agreement" } },
    )
  }
  const actionableOrders = state.orders.filter((o) => orderActionable(o, has)).length
  items.push({ key: "order", label: "订单待处理", count: actionableOrders, go: { tab: "orders" } })

  return items.filter((i) => i.count > 0)
}

export function orderVisible(o: MOrder, has: (p: Perm) => boolean) {
  return o.side === "buy" ? has("purchase") || has("finance") : has("supply") || has("finance")
}

// 当前步骤可由本账号操作：货款环节需财务权限，其余环节需对应业务权限
export function orderActionable(o: MOrder, has: (p: Perm) => boolean) {
  if (o.step >= 4) return false
  if (o.step === 3) return has("finance")
  return o.side === "buy" ? has("purchase") : has("supply")
}

export { ME }
