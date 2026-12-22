"use client"

import { useState } from "react"
import { yuan } from "@/lib/miniapp-data"
import { useMini } from "../store"
import { BottomBar, Btn, Card, KV, NumberInput, Price, SectionTitle, Sheet, Tag } from "../ui"

export function FixedDetail({ id }: { id: string }) {
  const { state, has, dispatch } = useMini()
  const f = state.fixeds.find((x) => x.id === id)
  const [open, setOpen] = useState(false)
  const [qty, setQty] = useState(100)
  if (!f) return null

  const mine = f.relation === "mine"
  const remain = f.planQty - f.takenQty
  const pct = Math.round((f.takenQty / f.planQty) * 100)

  let actions: React.ReactNode = null
  if (mine && has("purchase") && f.stage === "挂单中")
    actions = (
      <Btn variant="outline" onClick={() => dispatch({ type: "fixed/off", id: f.id })}>
        下架
      </Btn>
    )
  if (!mine && has("supply") && f.stage === "挂单中" && !f.my)
    actions = (
      <Btn
        onClick={() => {
          setQty(Math.min(100, remain))
          setOpen(true)
        }}
      >
        报价
      </Btn>
    )

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-3 py-3">
        <Card>
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-[16px] font-semibold">{f.title}</h2>
            <Tag>{f.my?.status ?? f.stage}</Tag>
          </div>
          <p className="mt-1 text-[12px] text-muted-foreground">
            {f.id} · {mine ? f.region : `${f.mill} · ${f.region}`}
          </p>
          <div className="mt-3 flex items-end justify-between">
            <Price value={f.price} className="text-[24px] text-primary" />
            <span className="text-[12px] text-muted-foreground">至 {f.validUntil}</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-[12px]">
            <span className="text-muted-foreground">已成交 {f.takenQty} 吨</span>
            <span className="text-muted-foreground">计划 {f.planQty} 吨</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
          </div>
        </Card>

        <Card>
          <KV
            rows={[
              ["品类", f.category],
              ["剩余可报", `${remain} 吨`],
              ["报名费 / 保证金", "免收"],
            ]}
          />
        </Card>

        {f.my && (
          <Card>
            <SectionTitle>我的报价</SectionTitle>
            <KV
              rows={[
                ["报量", `${f.my.qty} 吨`],
                ["预计金额", yuan(f.my.qty * f.price)],
                ["状态", <Tag key="s">{f.my.status}</Tag>],
              ]}
            />
          </Card>
        )}

        {mine && f.quotes.length > 0 && (
          <Card className="p-0">
            <div className="px-3.5 pt-3">
              <SectionTitle>报价</SectionTitle>
            </div>
            <ul className="divide-y divide-border">
              {f.quotes.map((q) => (
                <li key={q.name} className="flex items-center gap-2 px-3.5 py-3">
                  <div className="flex flex-1 flex-col">
                    <span className="text-[13px]">{q.name}</span>
                    <span className="text-[12px] tabular-nums text-muted-foreground">{q.qty} 吨</span>
                  </div>
                  {q.status === "待确认" && has("purchase") && f.stage === "挂单中" ? (
                    <>
                      <Btn size="sm" variant="ghost" onClick={() => dispatch({ type: "fixed/review", id: f.id, name: q.name, ok: false })}>
                        拒绝
                      </Btn>
                      <Btn
                        size="sm"
                        disabled={q.qty > remain}
                        onClick={() => dispatch({ type: "fixed/review", id: f.id, name: q.name, ok: true })}
                      >
                        确认
                      </Btn>
                    </>
                  ) : (
                    <Tag>{q.status}</Tag>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>

      {actions && <BottomBar>{actions}</BottomBar>}

      <Sheet open={open} title="报价" onClose={() => setOpen(false)}>
        <div className="flex flex-col gap-4">
          <div className="flex justify-between text-[12px] text-muted-foreground">
            <span>一口价 {f.price.toLocaleString("en-US")} 元/吨</span>
            <span>剩余 {remain} 吨</span>
          </div>
          <NumberInput value={qty} onChange={setQty} step={10} min={1} max={remain} suffix="吨" />
          <div className="flex justify-between text-[13px]">
            <span className="text-muted-foreground">预计金额</span>
            <span className="font-semibold tabular-nums">{yuan(qty * f.price)}</span>
          </div>
          <div className="flex">
            <Btn
              disabled={qty < 1 || qty > remain}
              onClick={() => (dispatch({ type: "fixed/quote", id: f.id, qty }), setOpen(false))}
            >
              提交报价
            </Btn>
          </div>
        </div>
      </Sheet>
    </div>
  )
}

export function AgreementDetail({ id }: { id: string }) {
  const { state, has, dispatch } = useMini()
  const g = state.agreements.find((x) => x.id === id)
  if (!g) return null
  const mine = g.relation === "mine"
  const actionable = !mine && has("supply") && g.myState === "待确认"

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-3 py-3">
        <Card>
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-[16px] font-semibold">{g.title}</h2>
            {!mine && <Tag>{g.myState}</Tag>}
          </div>
          <p className="mt-1 text-[12px] text-muted-foreground">
            {g.id}
            {!mine && ` · ${g.mill}`}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3 rounded-lg bg-muted/60 p-3">
            <div>
              <div className="text-[11px] text-muted-foreground">采购量</div>
              <div className="text-[16px] font-semibold tabular-nums">
                {g.qty}
                <span className="ml-0.5 text-[11px] font-normal text-muted-foreground">吨</span>
              </div>
            </div>
            <div>
              <div className="text-[11px] text-muted-foreground">结算价</div>
              <div className="text-[16px] font-semibold">{g.price}</div>
            </div>
          </div>
        </Card>

        <Card>
          <KV
            rows={[
              ["品类", g.category],
              ["交付截止", g.deliverBy],
              ["发单时间", g.sentAt],
              ["协议周期", g.period],
            ]}
          />
        </Card>

        {mine && (
          <Card className="p-0">
            <div className="px-3.5 pt-3">
              <SectionTitle>供应商确认</SectionTitle>
            </div>
            <ul className="divide-y divide-border">
              {g.suppliers.map((s) => (
                <li key={s.name} className="flex items-center justify-between px-3.5 py-3">
                  <span className="text-[13px]">{s.name}</span>
                  <Tag>{s.state}</Tag>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>

      {actionable && (
        <BottomBar>
          <Btn variant="outline" onClick={() => dispatch({ type: "agreement/confirm", id: g.id, ok: false })}>
            拒绝
          </Btn>
          <Btn onClick={() => dispatch({ type: "agreement/confirm", id: g.id, ok: true })}>确认接单</Btn>
        </BottomBar>
      )}
    </div>
  )
}
