"use client"

import { BatteryFull, ClipboardList, Factory, Home, Layers, Signal, User, Wifi } from "lucide-react"
import { cn } from "@/lib/utils"
import { useMini, type Route, type Tab } from "./store"
import { Btn, NavBar } from "./ui"
import { HomeTab } from "./pages/home"
import { BizTab } from "./pages/biz"
import { OrdersTab, OrderDetail } from "./pages/orders"
import {
  AddressEditPage,
  AddressesPage,
  BasesPage,
  InvoicesPage,
  MeTab,
  SettingsPage,
  SiteEditPage,
  SitesPage,
} from "./pages/me"
import { BidDetail } from "./pages/bid-detail"
import { AgreementDetail, FixedDetail } from "./pages/fixed-detail"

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
      return "竞价需求单"
    case "fixed":
      return "固定价需求单"
    case "agreement":
      return "协议需求单"
    case "order":
      return "订单详情"
    case "invoices":
      return "发票"
    case "bases":
      return "合作基地"
    case "addresses":
      return "收货地址"
    case "address-edit":
      return r.id ? "编辑地址" : "新增地址"
    case "sites":
      return "我的网点"
    case "site-edit":
      return r.id ? "编辑网点" : "新增网点"
    case "settings":
      return "设置"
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
    case "invoices":
      return <InvoicesPage />
    case "bases":
      return <BasesPage />
    case "addresses":
      return <AddressesPage />
    case "address-edit":
      return <AddressEditPage id={r.id} />
    case "sites":
      return <SitesPage />
    case "site-edit":
      return <SiteEditPage id={r.id} />
    case "settings":
      return <SettingsPage />
  }
}

function LoginScreen() {
  const { accounts, switchAccount } = useMini()
  return (
    <div className="flex flex-1 flex-col items-center bg-card px-8 pb-12 pt-24">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
        <Factory className="size-8" />
      </span>
      <span className="mt-4 text-[18px] font-semibold">钢厂专区</span>
      <div className="mt-auto flex w-full flex-col gap-3">
        <Btn className="flex-none" onClick={() => switchAccount(accounts[0].id)}>
          手机号快捷登录
        </Btn>
        <Btn variant="outline" className="flex-none" onClick={() => switchAccount(accounts[1].id)}>
          其他账号登录
        </Btn>
      </div>
    </div>
  )
}

export function MiniApp() {
  const { tab, setTab, stack, pop, account } = useMini()
  const top = stack[stack.length - 1]
  const brand = !top && tab === "home" && !!account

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

      {!account ? (
        <>
          <NavBar title="" />
          <LoginScreen />
        </>
      ) : top ? (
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
