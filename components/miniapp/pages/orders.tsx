"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { orderSteps, orderStepTitle, yuan } from "@/lib/miniapp-data"
import { orderActionable, orderVisible, useMini } from "../store"
import { BottomBar, Btn, Card, Chips, Empty, KV, Segmented, Tag } from "../ui"

type Side = "all" | "buy" | "sell"

export function OrdersTab() {
  const { state, has, push } = useMini()
  const [status, setStatus] = useState<"doing" | "done">("doing")
  const [side, setSide] = useState<Side>("all")

  const visible = state.orders.filter((o) => orderVisible(o, has))
  const sides = new Set(visible.map((o) => o.side))
  const sideItems: { key: Side; label: string }[] = [{ key: "all", label: "全部" }]
  if (sides.has("buy")) sideItems.push({ key: "buy", label: "采购单" })
  if (sides.has("sell")) sideItems.push({ key: "sell", label: "供货单" })
  const effSide = sideItems.some((s) => s.key === side) ? side : "all"

  const list = visible.filter(
    (o) => (status === "done" ? o.step >= 4 : o.step < 4) && (effSide === "all" || o.side === effSide),
  )

  return (
    <div className="flex flex-col gap-3 px-3 pt-2">
      <Segmented
        items={[
          { key: "doing", label: "履约中" },
          { key: "done", label: "已完成" },
        ]}
        value={status}
        onChange={setStatus}
      />
      {sideItems.length > 2 && <Chips items={sideItems} value={effSide} onChange={setSide} />}

      {list.length === 0 ? (
        <Empty />
      ) : (
        <div className="flex flex-col gap-2 pb-4">
          {list.map((o) => {
            const todo = orderActionable(o, has)
            return (
              <Card key={o.id} onClick={() => push({ name: "order", id: o.id })}>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
                    <Tag tone="gray">{o.channel}</Tag>
                    {o.id}
                  </span>
                  <span className={cn("text-[12px]", todo ? "font-medium text-amber-700" : "text-muted-foreground")}>
                    {o.step >= 4 ? "已完成" : todo ? `待${orderSteps[o.side][o.step]}` : orderStepTitle[o.side][o.step]}
                  </span>
                </div>
                <div className="mt-2 text-[14px] font-medium">{o.counterpart}</div>
                <div className="mt-2 flex items-end justify-between">
                  <span className="text-[12px] text-muted-foreground">
                    {o.category} {o.qty}吨 · {o.unitPrice.toLocaleString("en-US")}元/吨
                  </span>
                  <span className={cn("text-[15px] font-semibold tabular-nums", o.side === "sell" && "text-primary")}>
                    {yuan(o.qty * o.unitPrice)}
                  </span>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function OrderDetail({ id }: { id: string }) {
  const { state, has, dispatch } = useMini()
  const o = state.orders.find((x) => x.id === id)
  if (!o) return null

  const titles = orderStepTitle[o.side]
  const todo = orderActionable(o, has)
  const amount = o.qty * o.unitPrice

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-3 py-3">
        <Card>
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-muted-foreground">{o.id}</span>
            <Tag tone="gray">{o.channel}</Tag>
          </div>
          <div className="mt-2 text-[16px] font-semibold">{o.counterpart}</div>
          <div className="mt-3 text-[26px] font-semibold tabular-nums">{yuan(amount)}</div>
          <div className="text-[12px] text-muted-foreground">
            {o.category} · {o.qty} 吨 · {o.unitPrice.toLocaleString("en-US")} 元/吨
          </div>
        </Card>

        <Card>
          <ol className="flex flex-col">
            {titles.map((t, i) => {
              const done = i < o.step || o.step >= 4
              const active = i === o.step && o.step < 4
              const last = i === titles.length - 1
              return (
                <li key={t} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span
                      className={cn(
                        "mt-1 size-2.5 shrink-0 rounded-full",
                        done ? "bg-primary" : active ? "bg-card ring-2 ring-primary" : "bg-border",
                      )}
                    />
                    {!last && <span className={cn("w-px flex-1", done ? "bg-primary" : "bg-border")} />}
                  </div>
                  <div className={cn("flex flex-1 items-start justify-between", !last && "pb-4")}>
                    <span className={cn("text-[13px]", active ? "font-semibold text-foreground" : done ? "text-foreground" : "text-muted-foreground")}>
                      {t}
                    </span>
                    {i === 1 && (o.step >= 1) && (
                      <span className="text-[12px] tabular-nums text-muted-foreground">
                        {o.delivered}/{o.qty} 吨
                      </span>
                    )}
                    {i === 3 && o.step >= 3 && (
                      <span className="text-[12px] tabular-nums text-muted-foreground">{yuan(amount)}</span>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        </Card>

        <Card>
          <KV
            rows={[
              ["下单日期", o.createdAt],
              ["结算方式", o.channel === "协议" ? "按月结算" : "一次性结清"],
              ["合同", o.step >= 1 ? "已签署" : "待签署"],
            ]}
          />
        </Card>
      </div>

      {todo && (
        <BottomBar>
          <Btn onClick={() => dispatch({ type: "order/advance", id: o.id })}>{orderSteps[o.side][o.step]}</Btn>
        </BottomBar>
      )}
    </div>
  )
}
