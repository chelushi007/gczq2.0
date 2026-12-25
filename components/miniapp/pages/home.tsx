"use client"

import { useEffect, useRef, useState } from "react"
import {
  Search,
  Gavel,
  Tag as TagIcon,
  FileSignature,
  ClipboardList,
  ChevronRight,
  ChevronDown,
  MapPin,
  Star,
  Check,
  RefreshCw,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  banners,
  CITIES,
  distanceKm,
  marketQuotes,
  marketSources,
  nearbySites,
  photosOf,
  type BizMode,
  type MarketSource,
} from "@/lib/miniapp-data"
import { canQuoteFixed, canSignup, useMini, useTodos } from "../store"
import { Card, SectionTitle, Tag, Price, Sheet, Chips, Capsule } from "../ui"

const PREVIEW = 3
const TODO_PREVIEW = 3
const NEARBY_BATCH = 4
const SITE_BATCH = 3

function batchOf<T>(list: T[], page: number, size: number) {
  if (list.length <= size) return list
  const start = (page * size) % list.length
  return Array.from({ length: size }, (_, i) => list[(start + i) % list.length])
}

export function HomeTab() {
  const { state, has, push, setTab, setBizMode, setOrderFilter } = useMini()
  const todos = useTodos()
  const [city, setCity] = useState("苏州")
  const [cityOpen, setCityOpen] = useState(false)
  const [todosOpen, setTodosOpen] = useState(false)
  const [nearbyPage, setNearbyPage] = useState(0)
  const [sitePage, setSitePage] = useState(0)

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

  const nearbyAll = [
    ...state.bids
      .filter((b) => b.relation !== "mine" && (b.stage === "报名中" || b.stage === "竞价中"))
      .map((b) => ({
        key: b.id,
        kind: "竞价" as const,
        title: b.title,
        category: b.category,
        region: b.region,
        price: b.basePrice,
        qty: b.qty,
        go: () => push({ name: "bid", id: b.id }),
      })),
    ...state.fixeds
      .filter((f) => f.relation !== "mine" && f.stage === "挂单中")
      .map((f) => ({
        key: f.id,
        kind: "固定价" as const,
        title: f.title,
        category: f.category,
        region: f.region,
        price: f.price,
        qty: f.planQty - f.takenQty,
        go: () => push({ name: "fixed", id: f.id }),
      })),
  ]
    .map((n) => ({ ...n, km: distanceKm(city, n.region) }))
    .sort((a, b) => a.km - b.km)
  const nearby = batchOf(nearbyAll, nearbyPage, NEARBY_BATCH)

  const sitesAll = nearbySites
    .map((s) => ({ ...s, km: distanceKm(city, s.region) }))
    .sort((a, b) => a.km - b.km)
  const sites = batchOf(sitesAll, sitePage, SITE_BATCH)

  const shownTodos = todosOpen ? todos : todos.slice(0, TODO_PREVIEW)

  const showOpps = has("supply")

  return (
    <div className="flex flex-col">
      <div className="sticky top-0 z-10 flex h-11 items-center gap-2 bg-primary pl-3 pr-2 text-primary-foreground">
        <button
          onClick={() => setCityOpen(true)}
          className="flex shrink-0 items-center gap-0.5 text-[14px] font-medium active:opacity-70"
        >
          <MapPin className="size-4" />
          {city}
          <ChevronDown className="size-3.5 opacity-80" />
        </button>
        <div className="flex h-7 min-w-0 flex-1 items-center gap-1.5 rounded-full bg-card px-2.5 text-[12px] text-muted-foreground">
          <Search className="size-3.5 shrink-0" />
          <span className="truncate">搜索品类 / 钢厂 / 单号</span>
        </div>
        <Capsule tone="brand" inline />
      </div>

      <div className="flex flex-col gap-3 px-3 pt-3">
        <BannerCarousel />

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
              {shownTodos.map((t) => (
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
            {todos.length > TODO_PREVIEW && (
              <button
                onClick={() => setTodosOpen(!todosOpen)}
                aria-expanded={todosOpen}
                className="flex w-full items-center justify-center gap-0.5 border-t border-border py-2.5 text-[12px] text-muted-foreground active:bg-muted/60"
              >
                {todosOpen ? "收起" : `展开全部 ${todos.length} 项`}
                <ChevronDown className={cn("size-3.5 transition-transform", todosOpen && "rotate-180")} />
              </button>
            )}
          </Card>
        )}

        {showOpps && nearby.length > 0 && (
          <section>
            <SectionTitle
              extra={nearbyAll.length > NEARBY_BATCH && <Refresh onClick={() => setNearbyPage((p) => p + 1)} />}
            >
              周边需求
            </SectionTitle>
            <div className="-mx-3 flex snap-x gap-2 overflow-x-auto px-3 pb-0.5">
              {nearby.map((n) => (
                <button
                  key={n.key}
                  onClick={n.go}
                  className="w-36 shrink-0 snap-start overflow-hidden rounded-xl bg-card text-left active:opacity-80"
                >
                  <div className="relative h-20 bg-muted">
                    <img src={photosOf(n.category)[0] || "/placeholder.svg"} alt="" className="size-full object-cover" />
                    <span className="absolute left-1.5 top-1.5 rounded bg-foreground/60 px-1.5 py-0.5 text-[10px] text-background">
                      {n.kind}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 p-2.5">
                    <span className="truncate text-[13px] font-medium text-foreground">{n.title}</span>
                    <Price value={n.price} className="text-[14px] text-foreground" />
                    <span className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>{n.qty} 吨</span>
                      <span className="tabular-nums">{n.km} km</span>
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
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

        <MarketBoard />

        <section>
          <SectionTitle extra={sitesAll.length > SITE_BATCH && <Refresh onClick={() => setSitePage((p) => p + 1)} />}>
            网点推荐
          </SectionTitle>
          <div className="flex flex-col gap-2">
            {sites.map((s) => (
              <Card key={s.id} className="flex gap-3 p-2.5">
                <img src={s.image || "/placeholder.svg"} alt="" className="size-16 shrink-0 rounded-lg bg-muted object-cover" />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[14px] font-medium text-foreground">{s.name}</span>
                    <span className="shrink-0 text-[12px] tabular-nums text-muted-foreground">{s.km} km</span>
                  </div>
                  <span className="truncate text-[12px] text-muted-foreground">{s.detail}</span>
                  <div className="flex items-center gap-1.5">
                    {s.categories.map((c) => (
                      <Tag key={c} tone="gray">
                        {c}
                      </Tag>
                    ))}
                    <span className="ml-auto flex items-center gap-0.5 text-[11px] text-muted-foreground">
                      <Star className="size-3 fill-amber-400 text-amber-400" />
                      <span className="tabular-nums">{s.rating}</span>
                      <span className="ml-1 tabular-nums">成交 {s.deals}</span>
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      </div>

      <Sheet open={cityOpen} title="选择城市" onClose={() => setCityOpen(false)}>
        <ul className="flex flex-col">
          {CITIES.map((c) => (
            <li key={c}>
              <button
                onClick={() => {
                  setCity(c)
                  setCityOpen(false)
                }}
                className="flex h-11 w-full items-center justify-between border-b border-border text-[14px] last:border-b-0"
              >
                <span className={c === city ? "font-semibold text-primary" : "text-foreground"}>{c}</span>
                {c === city && <Check className="size-4 text-primary" />}
              </button>
            </li>
          ))}
        </ul>
      </Sheet>
    </div>
  )
}

function BannerCarousel() {
  const ref = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const t = setInterval(() => {
      const el = ref.current
      if (!el) return
      const next = (Math.round(el.scrollLeft / el.clientWidth) + 1) % banners.length
      el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" })
    }, 4000)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="relative overflow-hidden rounded-xl">
      <div
        ref={ref}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {banners.map((b) => (
          <div key={b.id} className="relative aspect-[2.4/1] w-full shrink-0 snap-center">
            <img src={b.image || "/placeholder.svg"} alt={b.title} className="size-full object-cover" />
            <span className="absolute bottom-3 left-3 text-[15px] font-semibold text-background [text-shadow:0_1px_4px_rgb(0_0_0/0.5)]">
              {b.title}
            </span>
          </div>
        ))}
      </div>
      <div className="absolute bottom-2 right-3 flex gap-1">
        {banners.map((b, i) => (
          <span
            key={b.id}
            className={cn("h-1 rounded-full bg-background transition-all", i === index ? "w-3" : "w-1 opacity-60")}
          />
        ))}
      </div>
    </div>
  )
}

const MARKET_ROWS = 5

function MarketBoard() {
  const [source, setSource] = useState<MarketSource>("mysteel")
  const [name, setName] = useState("全部")
  const [city, setCity] = useState("全部")
  const [cityOpen, setCityOpen] = useState(false)
  const [expanded, setExpanded] = useState(false)

  const all = marketQuotes[source]
  const names = ["全部", ...Array.from(new Set(all.map((q) => q.name)))]
  const cities = ["全部", ...Array.from(new Set(all.map((q) => q.city)))]
  const rows = all.filter((q) => (name === "全部" || q.name === name) && (city === "全部" || q.city === city))
  const shown = expanded ? rows : rows.slice(0, MARKET_ROWS)
  const showCompany = source === "scrap"

  const switchSource = (s: MarketSource) => {
    setSource(s)
    setName("全部")
    setCity("全部")
    setExpanded(false)
  }

  return (
    <section className="rounded-xl bg-card">
      <div role="tablist" className="flex items-center gap-5 border-b border-border px-3.5">
        {marketSources.map((s) => (
          <button
            key={s.key}
            role="tab"
            aria-selected={source === s.key}
            onClick={() => switchSource(s.key)}
            className={cn(
              "relative py-3 text-[14px]",
              source === s.key ? "font-semibold text-foreground" : "text-muted-foreground",
            )}
          >
            {s.label}
            {source === s.key && <span className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-primary" />}
          </button>
        ))}
        <span className="ml-auto text-[11px] tabular-nums text-muted-foreground">{all[0]?.date}</span>
      </div>

      <div className="flex items-center gap-2 px-3.5 pt-3">
        <div className="min-w-0 flex-1">
          <Chips
            items={names.map((n) => ({ key: n, label: n }))}
            value={name}
            onChange={(v) => {
              setName(v)
              setExpanded(false)
            }}
          />
        </div>
        <button
          onClick={() => setCityOpen(true)}
          className="flex shrink-0 items-center gap-0.5 rounded-full bg-muted px-2.5 py-1 text-[12px] text-foreground"
        >
          <span className="max-w-16 truncate">{city === "全部" ? "城市" : city}</span>
          <ChevronDown className="size-3" />
        </button>
      </div>

      <div className="px-3.5 pb-1 pt-2">
        <div className="flex items-center py-2 text-[11px] text-muted-foreground">
          <span className="flex-1">品名 / 规格</span>
          <span className="w-24">{showCompany ? "城市 / 企业" : "城市"}</span>
          <span className="w-20 text-right">价格(元/吨)</span>
        </div>
        <ul className="divide-y divide-border">
          {shown.map((q) => (
            <li key={q.id} className="flex items-center py-2.5">
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-[14px] font-medium text-foreground">{q.name}</span>
                <span className="text-[11px] text-muted-foreground">{q.spec}</span>
              </span>
              <span className="flex w-24 min-w-0 flex-col">
                <span className="truncate text-[13px] text-foreground">{q.city}</span>
                {showCompany && <span className="truncate text-[11px] text-muted-foreground">{q.company}</span>}
              </span>
              <span className="flex w-20 flex-col items-end">
                <span className="text-[15px] font-semibold tabular-nums text-foreground">
                  {q.price.toLocaleString("en-US")}
                </span>
                <span
                  className={cn(
                    "text-[11px] tabular-nums",
                    q.change > 0 ? "text-red-600" : q.change < 0 ? "text-emerald-600" : "text-muted-foreground",
                  )}
                >
                  {q.change > 0 ? `+${q.change}` : q.change < 0 ? q.change : "持平"}
                </span>
              </span>
            </li>
          ))}
        </ul>
        {rows.length === 0 && <div className="py-6 text-center text-[13px] text-muted-foreground">暂无数据</div>}
        {rows.length > MARKET_ROWS && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex w-full items-center justify-center gap-0.5 border-t border-border py-2.5 text-[12px] text-muted-foreground"
          >
            {expanded ? "收起" : `展开全部 ${rows.length} 条`}
            <ChevronDown className={cn("size-3.5 transition-transform", expanded && "rotate-180")} />
          </button>
        )}
      </div>

      <Sheet open={cityOpen} title="行情城市" onClose={() => setCityOpen(false)}>
        <div className="flex flex-wrap gap-2 pb-2">
          {cities.map((c) => (
            <button
              key={c}
              onClick={() => {
                setCity(c)
                setExpanded(false)
                setCityOpen(false)
              }}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-[13px]",
                c === city ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </Sheet>
    </section>
  )
}

function Refresh({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-0.5 text-[12px] text-muted-foreground active:opacity-60">
      <RefreshCw className="size-3.5" />
      换一批
    </button>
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
