"use client"

import { ChevronRight } from "lucide-react"
import { yuan } from "@/lib/miniapp-data"
import { orderStatus, orderVisible, useMini } from "../store"
import { Block } from "../ui"

export function RelatedOrders({ sourceId }: { sourceId: string }) {
  const { state, has, push } = useMini()
  const list = state.orders.filter((o) => o.sourceId === sourceId && orderVisible(o, has))
  if (!list.length) return null
  return (
    <Block title="关联订单">
      <ul className="flex flex-col divide-y divide-border">
        {list.map((o) => (
          <li key={o.id}>
            <button
              onClick={() => push({ name: "order", id: o.id })}
              className="flex w-full items-center gap-2 py-2.5 text-left first:pt-0"
            >
              <div className="flex flex-1 flex-col gap-0.5">
                <span className="text-[13px] font-medium">{o.counterpart}</span>
                <span className="text-[12px] text-muted-foreground">
                  {o.id} · {orderStatus(o)}
                </span>
              </div>
              <span className="text-[13px] font-semibold tabular-nums">{yuan(o.qty * o.unitPrice)}</span>
              <ChevronRight className="size-4 text-muted-foreground/60" />
            </button>
          </li>
        ))}
      </ul>
    </Block>
  )
}
