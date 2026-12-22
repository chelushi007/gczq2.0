"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { categories, supplierPool, type BizMode } from "@/lib/miniapp-data"
import { ME, useMini } from "../store"
import { BottomBar, Btn, Card, Segmented } from "../ui"

export function PublishPage({ mode: initial }: { mode: BizMode }) {
  const { dispatch, pop, setBizMode } = useMini()
  const [mode, setMode] = useState<BizMode>(initial)
  const [title, setTitle] = useState("")
  const [category, setCategory] = useState(categories[0])
  const [qty, setQty] = useState("")
  const [price, setPrice] = useState("")
  const [date, setDate] = useState("")
  const [picked, setPicked] = useState<string[]>([])

  const priceLabel = mode === "bid" ? "起拍价" : mode === "fixed" ? "一口价" : "结算价"
  const dateLabel = mode === "bid" ? "报名截止" : mode === "fixed" ? "有效期至" : "交付截止"
  const valid =
    title.trim() && Number(qty) > 0 && Number(price) > 0 && date && (mode !== "agreement" || picked.length > 0)

  function submit() {
    if (!valid) return
    const stamp = Date.now().toString().slice(-4)
    const q = Number(qty)
    const p = Number(price)
    const d = date.slice(5)
    if (mode === "bid")
      dispatch({
        type: "publish/bid",
        item: {
          id: `JJ20260912-${stamp}`,
          title: title.trim(),
          mill: ME,
          category,
          region: "江苏·南京",
          qty: q,
          basePrice: p,
          step: 10,
          deposit: q * 100,
          signupEnd: `${d} 17:00`,
          bidStart: "—",
          bidEnd: "—",
          stage: "审核中",
          relation: "mine",
          signups: [],
          quotes: [],
        },
      })
    if (mode === "fixed")
      dispatch({
        type: "publish/fixed",
        item: {
          id: `GD20260912-${stamp}`,
          title: title.trim(),
          mill: ME,
          category,
          region: "江苏·南京",
          price: p,
          planQty: q,
          takenQty: 0,
          validUntil: d,
          stage: "审核中",
          relation: "mine",
          quotes: [],
        },
      })
    if (mode === "agreement")
      dispatch({
        type: "publish/agreement",
        item: {
          id: `XYD20260912-${stamp}`,
          title: title.trim(),
          mill: ME,
          category,
          qty: q,
          price: `¥${p.toLocaleString("en-US")}/吨`,
          deliverBy: d,
          sentAt: "刚刚",
          period: "2026-01 ~ 2026-12",
          relation: "mine",
          suppliers: picked.map((name) => ({ name, state: "待确认" })),
        },
      })
    setBizMode(mode)
    pop()
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-3 py-3">
        <Segmented<BizMode>
          items={[
            { key: "bid", label: "竞价" },
            { key: "fixed", label: "固定价" },
            { key: "agreement", label: "协议" },
          ]}
          value={mode}
          onChange={setMode}
        />

        <Card className="divide-y divide-border p-0">
          <Field label="标题">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="请输入" className={inputCls} />
          </Field>
          <Field label="数量">
            <input value={qty} onChange={(e) => setQty(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="0" className={inputCls} />
            <span className="text-[13px] text-muted-foreground">吨</span>
          </Field>
          <Field label={priceLabel}>
            <input value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="0" className={inputCls} />
            <span className="text-[13px] text-muted-foreground">元/吨</span>
          </Field>
          <Field label={dateLabel}>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />
          </Field>
        </Card>

        <Card>
          <div className="mb-2.5 text-[13px] text-muted-foreground">品类</div>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-[13px]",
                  category === c ? "bg-primary/10 font-medium text-primary ring-1 ring-primary/30" : "bg-muted text-foreground",
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </Card>

        {mode === "agreement" && (
          <Card>
            <div className="mb-2.5 text-[13px] text-muted-foreground">供应商</div>
            <div className="flex flex-col gap-2">
              {supplierPool.map((s) => {
                const on = picked.includes(s)
                return (
                  <button
                    key={s}
                    onClick={() => setPicked((p) => (on ? p.filter((x) => x !== s) : [...p, s]))}
                    className={cn(
                      "flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-[13px]",
                      on ? "bg-primary/10 text-primary ring-1 ring-primary/30" : "bg-muted text-foreground",
                    )}
                  >
                    {s}
                    <span className={cn("size-4 rounded-full border-2", on ? "border-primary bg-primary" : "border-border")} />
                  </button>
                )
              })}
            </div>
          </Card>
        )}
      </div>
      <BottomBar>
        <Btn disabled={!valid} onClick={submit}>
          提交
        </Btn>
      </BottomBar>
    </div>
  )
}

const inputCls = "min-w-0 flex-1 bg-transparent text-right text-[14px] text-foreground outline-none placeholder:text-muted-foreground/60"

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex items-center gap-3 px-3.5 py-3.5">
      <span className="w-16 shrink-0 text-[14px] text-foreground">{label}</span>
      {children}
    </label>
  )
}
