"use client"

import { createContext, useContext, useMemo, useReducer, useState } from "react"
import {
  accounts,
  addresses,
  agreements,
  bases,
  bids,
  fixeds,
  orders,
  sites,
  ME,
  MY_TAX,
  type BizMode,
  type MAccount,
  type MAddress,
  type MAgreement,
  type MBase,
  type MBid,
  type MFixed,
  type MOrder,
  type MSite,
  type Perm,
} from "@/lib/miniapp-data"

export type Tab = "home" | "biz" | "orders" | "me"
export type OrderFilter = "todo" | "doing" | "done"
export type Route =
  | { name: "bid"; id: string }
  | { name: "fixed"; id: string }
  | { name: "agreement"; id: string }
  | { name: "order"; id: string }
  | { name: "invoices" }
  | { name: "bases" }
  | { name: "addresses" }
  | { name: "address-edit"; id?: string }
  | { name: "sites" }
  | { name: "site-edit"; id?: string }
  | { name: "settings" }

interface State {
  bids: MBid[]
  fixeds: MFixed[]
  agreements: MAgreement[]
  orders: MOrder[]
  bases: MBase[]
  addresses: MAddress[]
  sites: MSite[]
}

type Action =
  | { type: "bid/signup"; id: string }
  | { type: "fixed/quote"; id: string; qty: number }
  | { type: "address/save"; item: MAddress }
  | { type: "address/remove"; id: string }
  | { type: "address/default"; id: string }
  | { type: "site/save"; item: MSite }
  | { type: "site/remove"; id: string }
  | { type: "fixed/review"; id: string; name: string; ok: boolean }
  | { type: "agreement/confirm"; id: string; ok: boolean }
  | { type: "order/contract"; id: string }
  | { type: "order/receive"; id: string; did: string; received: number }
  | { type: "order/recon"; id: string }
  | { type: "order/payment"; id: string }
  | { type: "order/invoice"; id: string; invoiceType: "专票" | "普票"; email: string }

const NOW = "09-10 16:30"

function mapById<T extends { id: string }>(list: T[], id: string, fn: (t: T) => T) {
  return list.map((t) => (t.id === id ? fn(t) : t))
}

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "bid/signup":
      return { ...s, bids: mapById(s.bids, a.id, (b) => ({ ...b, relation: "joined", my: { signedAt: NOW } })) }
    case "fixed/quote":
      return {
        ...s,
        fixeds: mapById(s.fixeds, a.id, (f) => ({ ...f, relation: "joined", my: { qty: a.qty, at: NOW, status: "待确认" } })),
      }
    case "address/save": {
      const exists = s.addresses.some((x) => x.id === a.item.id)
      let list = exists ? s.addresses.map((x) => (x.id === a.item.id ? a.item : x)) : [...s.addresses, a.item]
      if (a.item.isDefault || list.length === 1) list = list.map((x) => ({ ...x, isDefault: x.id === a.item.id }))
      return { ...s, addresses: list }
    }
    case "address/remove": {
      const removed = s.addresses.find((x) => x.id === a.id)
      let list = s.addresses.filter((x) => x.id !== a.id)
      if (removed?.isDefault && list.length) list = list.map((x, i) => ({ ...x, isDefault: i === 0 }))
      return { ...s, addresses: list }
    }
    case "address/default":
      return { ...s, addresses: s.addresses.map((x) => ({ ...x, isDefault: x.id === a.id })) }
    case "site/save": {
      const exists = s.sites.some((x) => x.id === a.item.id)
      return { ...s, sites: exists ? s.sites.map((x) => (x.id === a.item.id ? a.item : x)) : [...s.sites, a.item] }
    }
    case "site/remove":
      return { ...s, sites: s.sites.filter((x) => x.id !== a.id) }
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
    case "agreement/confirm":
      return { ...s, agreements: mapById(s.agreements, a.id, (g) => ({ ...g, myState: a.ok ? "已确认" : "已拒绝" })) }
    case "order/contract":
      return {
        ...s,
        orders: mapById(s.orders, a.id, (o) => ({ ...o, contract: o.contract && { ...o.contract, state: "已确认", signedAt: NOW } })),
      }
    case "order/receive":
      return {
        ...s,
        orders: mapById(s.orders, a.id, (o) => ({
          ...o,
          deliveries: o.deliveries.map((d) => (d.id === a.did ? { ...d, state: "已收货", received: a.received } : d)),
        })),
      }
    case "order/recon":
      return {
        ...s,
        orders: mapById(s.orders, a.id, (o) => ({ ...o, recon: o.recon && { ...o.recon, state: "已确认", confirmedAt: NOW } })),
      }
    case "order/payment":
      return {
        ...s,
        orders: mapById(s.orders, a.id, (o) => ({ ...o, payment: o.payment && { ...o.payment, state: "已收款", confirmedAt: NOW } })),
      }
    case "order/invoice":
      return {
        ...s,
        orders: mapById(s.orders, a.id, (o) => ({
          ...o,
          invoice: { type: a.invoiceType, title: MY_TAX.title, taxNo: MY_TAX.taxNo, email: a.email, appliedAt: NOW, state: "已申请" },
        })),
      }
  }
}

interface Ctx {
  has: (p: Perm) => boolean
  tab: Tab
  setTab: (t: Tab) => void
  bizMode: BizMode
  setBizMode: (m: BizMode) => void
  orderFilter: OrderFilter
  setOrderFilter: (f: OrderFilter) => void
  stack: Route[]
  push: (r: Route) => void
  pop: () => void
  state: State
  dispatch: (a: Action) => void
  account: MAccount | null
  accounts: MAccount[]
  switchAccount: (id: string) => void
  logout: () => void
}

const MiniCtx = createContext<Ctx | null>(null)

export function MiniProvider({ perms, children }: { perms: Set<Perm>; children: React.ReactNode }) {
  const [tab, setTabState] = useState<Tab>("home")
  const [bizMode, setBizMode] = useState<BizMode>("bid")
  const [orderFilter, setOrderFilter] = useState<OrderFilter>("todo")
  const [stack, setStack] = useState<Route[]>([])
  const [accountId, setAccountId] = useState<string | null>(accounts[0].id)
  const [state, dispatch] = useReducer(reducer, { bids, fixeds, agreements, orders, bases, addresses, sites })

  const value = useMemo<Ctx>(
    () => ({
      account: accounts.find((a) => a.id === accountId) ?? null,
      accounts,
      switchAccount: (id) => {
        setAccountId(id)
        setStack([])
        setTabState("home")
      },
      logout: () => {
        setAccountId(null)
        setStack([])
        setTabState("home")
      },
      has: (p) => perms.has(p),
      tab,
      setTab: (t) => {
        setStack([])
        setTabState(t)
      },
      bizMode,
      setBizMode,
      orderFilter,
      setOrderFilter,
      stack,
      push: (r) => setStack((s) => [...s, r]),
      pop: () => setStack((s) => s.slice(0, -1)),
      state,
      dispatch,
    }),
    [perms, tab, bizMode, orderFilter, stack, state, accountId],
  )

  return <MiniCtx.Provider value={value}>{children}</MiniCtx.Provider>
}

export function useMini() {
  const c = useContext(MiniCtx)
  if (!c) throw new Error("useMini must be used within MiniProvider")
  return c
}

type Has = (p: Perm) => boolean

/* -------- 需求单 -------- */
// 「我发布的」归采购，「我参与的 / 可参与」归供货
export function canSee(has: Has, relation: "mine" | "joined" | "open") {
  return relation === "mine" ? has("purchase") : has("supply")
}

export function myBidRank(b: MBid) {
  if (!b.my?.price) return null
  return 1 + b.quotes.filter((q) => q.price < b.my!.price!).length
}

export function lowestQuote(b: MBid) {
  const all = b.quotes.map((q) => q.price)
  if (b.my?.price) all.push(b.my.price)
  return all.length ? Math.min(...all) : null
}

export function canSignup(b: MBid, has: Has) {
  return b.relation === "open" && b.stage === "报名中" && has("supply")
}

export function canQuoteFixed(f: MFixed, has: Has) {
  return f.relation === "open" && f.stage === "挂单中" && f.planQty - f.takenQty >= f.minQty && has("supply")
}

/* -------- 订单 -------- */
// 0 合同 1 收发货 2 对账 3 结算 4 开票 5 完成
export function orderStage(o: MOrder) {
  if (o.contract?.state !== "已确认") return 0
  if (!o.recon) return 1
  if (o.recon.state !== "已确认") return 2
  if (o.payment?.state !== "已收款") return 3
  if (o.invoice?.state !== "已开具") return 4
  return 5
}

export function receivedQty(o: MOrder) {
  return o.deliveries.reduce((n, d) => n + (d.state === "已收货" ? (d.received ?? d.qty) : 0), 0)
}

export function shippedQty(o: MOrder) {
  return o.deliveries.reduce((n, d) => n + d.qty, 0)
}

export type OrderActionKey = "contract" | "receive" | "recon" | "payment" | "invoice"
export const actionLabel: Record<OrderActionKey, string> = {
  contract: "确认合同",
  receive: "确认收货",
  recon: "确认对账",
  payment: "确认收款",
  invoice: "申请开票",
}

export function orderAction(o: MOrder, has: Has): OrderActionKey | null {
  const st = orderStage(o)
  if (st === 0 && o.side === "sell" && o.contract?.state === "待确认" && has("supply")) return "contract"
  if (st === 1 && o.side === "buy" && o.deliveries.some((d) => d.state === "在途") && has("purchase")) return "receive"
  if (st === 2 && o.side === "sell" && has("supply")) return "recon"
  if (st === 3 && o.side === "sell" && o.payment?.state === "待确认" && has("finance")) return "payment"
  if (st === 4 && o.side === "buy" && !o.invoice && has("finance")) return "invoice"
  return null
}

export function orderStatus(o: MOrder) {
  const st = orderStage(o)
  switch (st) {
    case 0:
      return o.contract ? "合同待确认" : "待发起合同"
    case 1:
      if (o.deliveries.some((d) => d.state === "在途")) return o.side === "buy" ? "待收货" : "运输中"
      return shippedQty(o) < o.qty ? "待发货" : "待对账"
    case 2:
      return "对账待确认"
    case 3:
      return o.payment ? "收款待确认" : "待付款"
    case 4:
      return o.invoice ? "开票中" : "待开票"
    default:
      return "已完成"
  }
}

export function orderVisible(o: MOrder, has: Has) {
  return o.side === "buy" ? has("purchase") || has("finance") : has("supply") || has("finance")
}

/* -------- 待办 -------- */
export function useTodos() {
  const { has, state } = useMini()
  const items: { key: string; label: string; count: number; go: { tab: Tab; mode?: BizMode; filter?: OrderFilter } }[] = []

  if (has("purchase")) {
    const fq = state.fixeds
      .filter((f) => f.relation === "mine")
      .reduce((n, f) => n + f.quotes.filter((q) => q.status === "待确认").length, 0)
    items.push({ key: "fq", label: "固定价报价待确认", count: fq, go: { tab: "biz", mode: "fixed" } })
  }
  if (has("supply")) {
    const ag = state.agreements.filter((g) => g.relation === "joined" && g.myState === "待确认").length
    items.push({ key: "ag", label: "协议报价待确认", count: ag, go: { tab: "biz", mode: "agreement" } })
  }

  const visible = state.orders.filter((o) => orderVisible(o, has))
  ;(Object.keys(actionLabel) as OrderActionKey[]).forEach((k) => {
    const count = visible.filter((o) => orderAction(o, has) === k).length
    items.push({ key: k, label: `待${actionLabel[k]}`, count, go: { tab: "orders", filter: "todo" } })
  })

  return items.filter((i) => i.count > 0)
}

export { ME }
