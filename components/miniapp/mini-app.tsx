"use client"

import { BatteryFull, ClipboardList, Home, Layers, Signal, User, Wifi } from "lucide-react"
import { cn } from "@/lib/utils"
import { useMini, type Route, type Tab } from "./store"
import { NavBar } from "./ui"
import { HomeTab } from "./pages/home"
import { BizTab } from "./pages/biz"
import { OrdersTab, OrderDetail } from "./pages/orders"
import { BasesPage, InvitesPage, InvoicesPage, MeTab, PaymentsPage, ReversePage } from "./pages/me"
import { BidDetail } from "./pages/bid-detail"
import { AgreementDetail, FixedDetail } from "./pages/fixed-detail"
import { PublishPage } from "./pages/publish"

const tabs: { key: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "home", label: "首页", icon: Home },
  { key: "biz", label: "回收", icon: Layers },
  { key: "orders", label: "订单", icon: ClipboardList },
  { key: "me", label: "我的", icon: User },
]

const tabTitle: Record<Tab, string> = { home: "钢厂专区", biz: "回收", orders: "订单", me: "我的" }

function routeTitle(r: Route) {
  switch (r.name) {
    case "bid":
      return "竞价详情"
    case "fixed":
      return "一口价详情"
    case "agreement":
      return "协议单"
    case "order":
      return "订单详情"
    case "publish":
      return "发布回收"
    case "payments":
      return r.side === "buy" ? "货款支付" : "货款收取"
    case "invoices":
      return "发票"
    case "reverse":
      return "反向开票"
    case "bases":
      return "合作基地"
    case "invites":
      return "合作邀约"
  }
}

function RoutePage({ r }: { r: Route }) {
  switch (r.name) {
    case "bid":
      return <BidDetail id={r.id} />
    case "fixed":
      return <FixedDetail id={r.id} />
    case "agreement":
      return <AgreementDetail id={r.id} />
    case "order":
      return <OrderDetail id={r.id} />
    case "publish":
      return <PublishPage mode={r.mode} />
    case "payments":
      return <PaymentsPage side={r.side} />
    case "invoices":
      return <InvoicesPage />
    case "reverse":
      return <ReversePage />
    case "bases":
      return <BasesPage />
    case "invites":
      return <InvitesPage />
  }
}

export function MiniApp() {
  const { tab, setTab, stack, pop } = useMini()
  const top = stack[stack.length - 1]
  const brand = !top && tab === "home"

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-muted">
      <div className={cn("flex h-11 shrink-0 items-end justify-between px-7 pb-1.5 text-[13px] font-semibold", brand ? "bg-primary text-primary-foreground" : "bg-card text-foreground")}>
        <span className="tabular-nums">9:41</span>
        <span className="flex items-center gap-1">
          <Signal className="size-3.5" />
          <Wifi className="size-3.5" />
          <BatteryFull className="size-4" />
        </span>
      </div>

      {top ? (
        <>
          <NavBar title={routeTitle(top)} onBack={pop} />
          <div className="relative min-h-0 flex-1 overflow-y-auto">
            <RoutePage key={stack.length} r={top} />
          </div>
        </>
      ) : (
        <>
          <NavBar title={tabTitle[tab]} tone={brand ? "brand" : "light"} />
          <div className="min-h-0 flex-1 overflow-y-auto pb-4">
            {tab === "home" && <HomeTab />}
            {tab === "biz" && <BizTab />}
            {tab === "orders" && <OrdersTab />}
            {tab === "me" && <MeTab />}
          </div>
          <nav className="flex shrink-0 border-t border-border bg-card pb-5 pt-1.5">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                aria-current={tab === t.key ? "page" : undefined}
                className={cn("flex flex-1 flex-col items-center gap-0.5 text-[10px]", tab === t.key ? "text-primary" : "text-muted-foreground")}
              >
                <t.icon className="size-5" />
                {t.label}
              </button>
            ))}
          </nav>
        </>
      )}
    </div>
  )
}
