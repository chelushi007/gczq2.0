"use client"

import { useState } from "react"
import { photosOf, yuan } from "@/lib/miniapp-data"
import { cn } from "@/lib/utils"
import { canQuoteFixed, useMini, ME } from "../store"
import { Block, BottomBar, Btn, Card, Gallery, KV, NumberInput, Price, Sheet, Tag } from "../ui"
import { RelatedOrders } from "./related-orders"

export function FixedDetail({ id }: { id: string }) {
  const { state, has, dispatch } = useMini()
  const [target, setTarget] = useState<{ name: string; ok: boolean } | null>(null)
  const f = state.fixeds.find((x) => x.id === id)
  const remain = f ? f.planQty - f.takenQty : 0
  const activeSites = state.sites.filter((s) => s.status === "营业中")
  const [quoting, setQuoting] = useState(false)
  const [qty, setQty] = useState(() => (f ? Math.min(remain, Math.max(f.minQty, 100)) : 0))
  const [siteId, setSiteId] = useState(activeSites[0]?.id)
  if (!f) return null

  const validQty = Math.max(0, Math.min(remain, qty))
  const canQuote = canQuoteFixed(f, has)
  const mine = f.relation === "mine"
  const pct = Math.round((f.takenQty / f.planQty) * 100)
  const canReview = mine && has("purchase")
  const pending = f.quotes.filter((q) => q.status === "待确认")
  const targetQuote = target && f.quotes.find((q) => q.name === target.name)

  return (
    <div className="relative flex h-full flex-col">
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-3 py-3">
        <Card>
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-[16px] font-semibold leading-snug">{f.title}</h2>
            <Tag>{f.stage}</Tag>
          </div>
          <div className="mt-1 text-[12px] text-muted-foreground">
            {f.id} · {mine ? f.region : `${f.mill} · ${f.region}`}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-muted px-3 py-2.5">
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] text-muted-foreground">收购价</span>
              <Price value={f.price} className="text-[17px] text-primary" />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] text-muted-foreground">剩余可收</span>
              <span className="text-[17px] font-semibold tabular-nums">
                {f.planQty - f.takenQty}
                <span className="ml-0.5 text-[11px] font-normal text-muted-foreground">吨</span>
              </span>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 text-[12px] text-muted-foreground">
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
            </div>
            <span className="tabular-nums">
              {f.takenQty}/{f.planQty} 吨
            </span>
          </div>
        </Card>

        {f.my && (
          <Block title="我的报价">
            <KV
              rows={[
                ["报量", `${f.my.qty} 吨`],
                ["金额", yuan(f.my.qty * f.price)],
                ["报价时间", f.my.at],
                ["确认状态", <Tag key="s">{f.my.status}</Tag>],
              ]}
            />
          </Block>
        )}

        {mine && f.quotes.length > 0 && (
          <Block
            title="报价确认"
            extra={pending.length > 0 && <span className="text-[12px] text-amber-700">{pending.length} 条待确认</span>}
          >
            <ul className="flex flex-col divide-y divide-border">
              {f.quotes.map((q) => (
                <li key={q.name} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[13px] font-medium">{q.name}</span>
                    <Tag>{q.status}</Tag>
                  </div>
                  <div className="flex items-center justify-between text-[12px] text-muted-foreground">
                    <span className="tabular-nums">
                      {q.qty} 吨 · {yuan(q.qty * f.price)} · {q.at}
                    </span>
                    {q.status === "待确认" && canReview && (
                      <span className="flex gap-2">
                        <Btn size="sm" variant="ghost" onClick={() => setTarget({ name: q.name, ok: false })}>
                          拒绝
                        </Btn>
                        <Btn size="sm" onClick={() => setTarget({ name: q.name, ok: true })}>
                          确认
                        </Btn>
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Block>
        )}

        <Block title="物资图片">
          <Gallery images={photosOf(f.category)} title={f.title} />
        </Block>

        <Block title="需求信息">
          <KV
            rows={[
              ["品类", f.category],
              ["计划收购", `${f.planQty} 吨`],
              ["起报量", `${f.minQty} 吨`],
              ["有效期至", f.validUntil],
              ["交付期限", f.deliverBy],
              ["结算方式", f.settle],
              ["发布时间", f.publishedAt],
            ]}
          />
        </Block>

        <RelatedOrders sourceId={f.id} />
      </div>

      {canQuote && (
        <BottomBar>
          <div className="flex flex-1 flex-col">
            <span className="text-[11px] text-muted-foreground">剩余可收 {remain} 吨</span>
            <Price value={f.price} className="text-[16px] text-primary" />
          </div>
          <Btn className="max-w-36" onClick={() => setQuoting(true)}>
            报价
          </Btn>
        </BottomBar>
      )}

      <Sheet open={quoting} title="报价" onClose={() => setQuoting(false)}>
        <div className="flex flex-col gap-4">
          <KV
            rows={[
              ["钢厂", f.mill],
              ["品类", f.category],
              ["收购价", `${f.price.toLocaleString("en-US")} 元/吨`],
            ]}
          />
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-[12px] text-muted-foreground">
              <span>报量</span>
              <span className="tabular-nums">
                {f.minQty} ~ {remain} 吨
              </span>
            </div>
            <NumberInput value={qty} onChange={setQty} step={10} min={f.minQty} max={remain} suffix="吨" />
          </div>
          {activeSites.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-[12px] text-muted-foreground">发货网点</span>
              <div className="flex flex-wrap gap-2">
                {activeSites.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSiteId(s.id)}
                    aria-pressed={siteId === s.id}
                    className={cn(
                      "rounded-full border px-3 py-1 text-[12px]",
                      siteId === s.id ? "border-primary bg-primary/10 text-primary" : "border-border text-foreground/80",
                    )}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="flex items-center justify-between border-t border-border pt-3 text-[13px]">
            <span className="text-muted-foreground">金额</span>
            <span className="text-[17px] font-semibold tabular-nums">{yuan(validQty * f.price)}</span>
          </div>
          <div className="flex">
            <Btn
              disabled={qty < f.minQty || qty > remain}
              onClick={() => {
                dispatch({ type: "fixed/quote", id: f.id, qty: validQty })
                setQuoting(false)
              }}
            >
              提交报价
            </Btn>
          </div>
        </div>
      </Sheet>

      <Sheet open={!!targetQuote} title={target?.ok ? "确认报价" : "拒绝报价"} onClose={() => setTarget(null)}>
        {targetQuote && target && (
          <div className="flex flex-col gap-4">
            <KV
              rows={[
                ["供应商", targetQuote.name],
                ["报量", `${targetQuote.qty} 吨`],
                ["单价", `${f.price.toLocaleString("en-US")} 元/吨`],
                ["金额", <span key="a" className="font-semibold">{yuan(targetQuote.qty * f.price)}</span>],
              ]}
            />
            <div className="flex">
              <Btn
                variant={target.ok ? "primary" : "ghost"}
                onClick={() => {
                  dispatch({ type: "fixed/review", id: f.id, name: target.name, ok: target.ok })
                  setTarget(null)
                }}
              >
                {target.ok ? "确认" : "拒绝"}
              </Btn>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  )
}

export function AgreementDetail({ id }: { id: string }) {
  const { state, has, dispatch } = useMini()
  const [action, setAction] = useState<boolean | null>(null)
  const g = state.agreements.find((x) => x.id === id)
  if (!g) return null

  const mine = g.relation === "mine"
  const canConfirm = !mine && g.myState === "待确认" && has("supply")
  const confirmed = g.suppliers.filter((s) => s.state === "已确认").length

  return (
    <div className="relative flex h-full flex-col">
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-3 py-3">
        <Card>
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-[16px] font-semibold leading-snug">{g.title}</h2>
            <Tag>{mine ? (confirmed === g.suppliers.length ? "已确认" : "待确认") : g.myState}</Tag>
          </div>
          <div className="mt-1 text-[12px] text-muted-foreground">
            {g.id} · {mine ? `下发 ${g.suppliers.length} 家` : g.mill}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-muted px-3 py-2.5">
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] text-muted-foreground">协议价</span>
              <span className="text-[17px] font-semibold text-primary">{g.price}</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] text-muted-foreground">数量</span>
              <span className="text-[17px] font-semibold tabular-nums">
                {g.qty}
                <span className="ml-0.5 text-[11px] font-normal text-muted-foreground">吨</span>
              </span>
            </div>
          </div>
        </Card>

        {mine && (
          <Block title="供应商确认" extra={<span className="text-[12px] text-muted-foreground">{confirmed}/{g.suppliers.length}</span>}>
            <ul className="flex flex-col divide-y divide-border">
              {g.suppliers.map((s) => (
                <li key={s.name} className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-[13px] font-medium">{s.name}</span>
                    <span className="text-[12px] tabular-nums text-muted-foreground">{s.qty} 吨</span>
                  </div>
                  <Tag>{s.state}</Tag>
                </li>
              ))}
            </ul>
          </Block>
        )}

        <Block title="物资图片">
          <Gallery images={photosOf(g.category)} title={g.title} />
        </Block>

        <Block title="协议信息">
          <KV
            rows={[
              ["长协合同", g.contractNo],
              ["协议期", g.period],
              ["品类", g.category],
              ["数量", `${g.qty} 吨`],
              ["价格", g.price],
              ["交付期限", g.deliverBy],
              ["结算方式", g.settle],
              ["下发时间", g.sentAt],
            ]}
          />
        </Block>

        <RelatedOrders sourceId={g.id} />
      </div>

      {canConfirm && (
        <BottomBar>
          <Btn variant="ghost" className="max-w-28" onClick={() => setAction(false)}>
            拒绝
          </Btn>
          <Btn onClick={() => setAction(true)}>确认报价</Btn>
        </BottomBar>
      )}

      <Sheet open={action !== null} title={action ? "确认报价" : "拒绝报价"} onClose={() => setAction(null)}>
        <div className="flex flex-col gap-4">
          <KV
            rows={[
              ["钢厂", g.mill],
              ["供货方", ME],
              ["品类 / 数量", `${g.category} · ${g.qty} 吨`],
              ["价格", g.price],
              ["交付期限", g.deliverBy],
            ]}
          />
          <div className="flex">
            <Btn
              variant={action ? "primary" : "ghost"}
              onClick={() => {
                dispatch({ type: "agreement/confirm", id: g.id, ok: !!action })
                setAction(null)
              }}
            >
              {action ? "确认" : "拒绝"}
            </Btn>
          </div>
        </div>
      </Sheet>
    </div>
  )
}
