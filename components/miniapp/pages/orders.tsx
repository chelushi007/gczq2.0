"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { MY_TAX, orderStages, photosOf, ton, yuan, type MOrder } from "@/lib/miniapp-data"
import {
  actionLabel,
  orderAction,
  orderStage,
  orderStatus,
  orderVisible,
  receivedQty,
  shippedQty,
  useMini,
  ME,
  type OrderActionKey,
  type OrderFilter,
} from "../store"
import { Block, BottomBar, Btn, Card, Chips, Empty, Field, Gallery, KV, Segmented, Sheet, Stepper, Tag } from "../ui"

type Side = "all" | "buy" | "sell"

export function OrdersTab() {
  const { state, has, push, orderFilter, setOrderFilter } = useMini()
  const [side, setSide] = useState<Side>("all")

  const visible = state.orders.filter((o) => orderVisible(o, has))
  const sides = new Set(visible.map((o) => o.side))
  const sideItems: { key: Side; label: string }[] = [{ key: "all", label: "全部" }]
  if (sides.has("buy")) sideItems.push({ key: "buy", label: "采购单" })
  if (sides.has("sell")) sideItems.push({ key: "sell", label: "供货单" })
  const effSide = sideItems.some((s) => s.key === side) ? side : "all"

  const todoCount = visible.filter((o) => orderAction(o, has)).length
  const list = visible.filter((o) => {
    if (effSide !== "all" && o.side !== effSide) return false
    if (orderFilter === "todo") return !!orderAction(o, has)
    if (orderFilter === "doing") return orderStage(o) < 5
    return orderStage(o) === 5
  })

  return (
    <div className="flex flex-col gap-3 px-3 pt-2">
      <Segmented<OrderFilter>
        items={[
          { key: "todo", label: todoCount ? `待处理 ${todoCount}` : "待处理" },
          { key: "doing", label: "履约中" },
          { key: "done", label: "已完成" },
        ]}
        value={orderFilter}
        onChange={setOrderFilter}
      />
      {sideItems.length > 2 && <Chips items={sideItems} value={effSide} onChange={setSide} />}

      {list.length === 0 ? (
        <Empty />
      ) : (
        <div className="flex flex-col gap-2 pb-4">
          {list.map((o) => {
            const act = orderAction(o, has)
            return (
              <Card key={o.id} onClick={() => push({ name: "order", id: o.id })}>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                    <Tag tone={o.side === "buy" ? "blue" : "gray"}>{o.side === "buy" ? "采购" : "供货"}</Tag>
                    {o.channel} · {o.id}
                  </span>
                  <span className={cn("text-[12px]", act ? "font-medium text-amber-700" : "text-muted-foreground")}>
                    {act ? `待${actionLabel[act]}` : orderStatus(o)}
                  </span>
                </div>
                <div className="mt-2 text-[14px] font-medium">{o.counterpart}</div>
                <div className="mt-2 flex items-end justify-between">
                  <span className="text-[12px] text-muted-foreground">
                    {o.category} {o.qty}吨 · {o.unitPrice.toLocaleString("en-US")}元/吨
                  </span>
                  <span className="text-[15px] font-semibold tabular-nums">{yuan(o.qty * o.unitPrice)}</span>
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
  const { state, has, push, dispatch } = useMini()
  const [sheet, setSheet] = useState<OrderActionKey | null>(null)
  const [deliveryId, setDeliveryId] = useState<string | null>(null)
  const o = state.orders.find((x) => x.id === id)
  if (!o) return null

  const stage = orderStage(o)
  const act = orderAction(o, has)
  const amount = o.qty * o.unitPrice
  const received = receivedQty(o)
  const shipped = shippedQty(o)
  const canReceive = o.side === "buy" && has("purchase")
  const firstInTransit = o.deliveries.find((d) => d.state === "在途")
  const sourceRoute =
    o.sourceId.startsWith("JJ") ? "bid" : o.sourceId.startsWith("GD") ? "fixed" : "agreement"
  const sourceExists =
    sourceRoute === "bid"
      ? state.bids.some((b) => b.id === o.sourceId)
      : sourceRoute === "fixed"
        ? state.fixeds.some((f) => f.id === o.sourceId)
        : state.agreements.some((g) => g.id === o.sourceId)

  const openAction = (k: OrderActionKey) => {
    if (k === "receive") setDeliveryId(firstInTransit?.id ?? null)
    setSheet(k)
  }
  const close = () => setSheet(null)

  return (
    <div className="relative flex h-full flex-col">
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-3 py-3">
        <Card>
          <div className="flex items-center justify-between">
            <span className={cn("text-[18px] font-semibold", act ? "text-amber-700" : stage === 5 ? "text-emerald-700" : "text-foreground")}>
              {act ? `待${actionLabel[act]}` : orderStatus(o)}
            </span>
            <Tag tone={o.side === "buy" ? "blue" : "gray"}>{o.side === "buy" ? "采购单" : "供货单"}</Tag>
          </div>
          <div className="mt-1 text-[13px] text-muted-foreground">{o.counterpart}</div>
          <div className="mt-3 flex items-end justify-between">
            <span className="text-[24px] font-semibold tabular-nums">{yuan(amount)}</span>
            <span className="pb-1 text-[12px] text-muted-foreground">
              {o.category} {o.qty}吨 · {o.unitPrice.toLocaleString("en-US")}元/吨
            </span>
          </div>
          <div className="mt-4">
            <Stepper steps={orderStages} current={stage} />
          </div>
        </Card>

        {o.contract && (
          <Block title="合同" extra={<Tag>{o.contract.state}</Tag>}>
            <KV
              rows={[
                ["合同编号", o.contract.no],
                ["发起时间", o.contract.sentAt],
                ["签署时间", o.contract.signedAt ?? "—"],
              ]}
            />
          </Block>
        )}

        {stage >= 1 && (
          <Block
            title="收发货"
            extra={
              <span className="text-[12px] tabular-nums text-muted-foreground">
                实收 {ton(received)} / {o.qty} 吨
              </span>
            }
          >
            <div className="mb-3 h-1 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (received / o.qty) * 100)}%` }} />
            </div>
            {o.deliveries.length === 0 ? (
              <div className="py-3 text-center text-[12px] text-muted-foreground">暂无发货</div>
            ) : (
              <ul className="flex flex-col divide-y divide-border">
                {o.deliveries.map((d) => (
                  <li key={d.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                    <div className="flex flex-1 flex-col gap-0.5">
                      <span className="text-[13px] font-medium">{d.plate}</span>
                      <span className="text-[12px] tabular-nums text-muted-foreground">
                        {d.date} · 发 {ton(d.qty)} 吨{d.received !== undefined && ` · 收 ${ton(d.received)} 吨`}
                      </span>
                    </div>
                    {d.state === "在途" && canReceive ? (
                      <Btn
                        size="sm"
                        onClick={() => {
                          setDeliveryId(d.id)
                          setSheet("receive")
                        }}
                      >
                        确认收货
                      </Btn>
                    ) : (
                      <Tag tone={d.state === "在途" ? "blue" : "green"}>{d.state}</Tag>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Block>
        )}

        {o.recon && (
          <Block title="对账" extra={<Tag>{o.recon.state}</Tag>}>
            <KV
              rows={[
                ["对账单号", o.recon.no],
                ["发货重量", `${ton(shipped)} 吨`],
                ["实收重量", `${ton(o.recon.netQty)} 吨`],
                ["扣杂", `${ton(o.recon.deduct)} 吨`],
                ["结算金额", <span key="a" className="font-semibold">{yuan(o.recon.amount)}</span>],
                ["确认时间", o.recon.confirmedAt ?? "—"],
              ]}
            />
          </Block>
        )}

        {stage >= 3 && (
          <Block title="结算" extra={<Tag>{o.payment ? (o.payment.state === "已收款" ? "已收款" : "待确认") : "待付款"}</Tag>}>
            {o.payment ? (
              <KV
                rows={[
                  ["付款单号", o.payment.no],
                  ["付款金额", <span key="a" className="font-semibold">{yuan(o.payment.amount)}</span>],
                  ["付款时间", o.payment.paidAt],
                  ["收款账户", o.payment.account],
                  ["收款确认", o.payment.confirmedAt ?? "—"],
                ]}
              />
            ) : (
              <KV rows={[["应付金额", yuan(o.recon?.amount ?? amount)]]} />
            )}
          </Block>
        )}

        {stage >= 4 && (
          <Block title="发票" extra={<Tag>{o.invoice ? o.invoice.state : "未申请"}</Tag>}>
            {o.invoice ? (
              <KV
                rows={[
                  ["发票类型", o.invoice.type === "专票" ? "增值税专用发票" : "增值税普通发票"],
                  ["抬头", o.invoice.title],
                  ["税号", o.invoice.taxNo],
                  ["接收邮箱", o.invoice.email],
                  ["申请时间", o.invoice.appliedAt],
                ]}
              />
            ) : (
              <KV rows={[["开票金额", yuan(o.payment?.amount ?? amount)]]} />
            )}
          </Block>
        )}

        <Block title="物资图片">
          <Gallery images={photosOf(o.category)} title={o.sourceTitle} />
        </Block>

        <Block title="订单信息">
          <KV
            rows={[
              ["订单编号", o.id],
              [
                "来源需求",
                sourceExists ? (
                  <button key="s" onClick={() => push({ name: sourceRoute, id: o.sourceId })} className="text-primary">
                    {o.sourceTitle}
                  </button>
                ) : (
                  o.sourceTitle
                ),
              ],
              ["回收方式", o.channel],
              [o.side === "buy" ? "供货方" : "采购方", o.counterpart],
              ["品类", o.category],
              ["数量", `${o.qty} 吨`],
              ["单价", `${o.unitPrice.toLocaleString("en-US")} 元/吨`],
              ["结算方式", o.settle],
              ["下单日期", o.createdAt],
            ]}
          />
        </Block>
      </div>

      {act && (
        <BottomBar>
          <Btn onClick={() => openAction(act)}>{actionLabel[act]}</Btn>
        </BottomBar>
      )}

      <Sheet open={sheet === "contract"} title="确认合同" onClose={close}>
        <ContractSheet o={o} onDone={() => (dispatch({ type: "order/contract", id: o.id }), close())} />
      </Sheet>
      <Sheet open={sheet === "receive"} title="确认收货" onClose={close}>
        {deliveryId && (
          <ReceiveSheet
            key={deliveryId}
            o={o}
            did={deliveryId}
            onDone={(n) => (dispatch({ type: "order/receive", id: o.id, did: deliveryId, received: n }), close())}
          />
        )}
      </Sheet>
      <Sheet open={sheet === "recon"} title="确认对账" onClose={close}>
        {o.recon && (
          <div className="flex flex-col gap-4">
            <KV
              rows={[
                ["对账单号", o.recon.no],
                ["发货重量", `${ton(shipped)} 吨`],
                ["实收重量", `${ton(o.recon.netQty)} 吨`],
                ["扣杂", `${ton(o.recon.deduct)} 吨`],
                ["单价", `${o.unitPrice.toLocaleString("en-US")} 元/吨`],
                ["结算金额", <span key="a" className="text-[16px] font-semibold">{yuan(o.recon.amount)}</span>],
              ]}
            />
            <div className="flex">
              <Btn onClick={() => (dispatch({ type: "order/recon", id: o.id }), close())}>确认</Btn>
            </div>
          </div>
        )}
      </Sheet>
      <Sheet open={sheet === "payment"} title="确认收款" onClose={close}>
        {o.payment && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col items-center gap-1 py-2">
              <span className="text-[12px] text-muted-foreground">{o.counterpart}</span>
              <span className="text-[26px] font-semibold tabular-nums">{yuan(o.payment.amount)}</span>
            </div>
            <KV
              rows={[
                ["付款单号", o.payment.no],
                ["付款时间", o.payment.paidAt],
                ["收款账户", o.payment.account],
              ]}
            />
            <div className="flex">
              <Btn onClick={() => (dispatch({ type: "order/payment", id: o.id }), close())}>确认已收款</Btn>
            </div>
          </div>
        )}
      </Sheet>
      <Sheet open={sheet === "invoice"} title="申请开票" onClose={close}>
        <InvoiceSheet
          o={o}
          onDone={(t, email) => (dispatch({ type: "order/invoice", id: o.id, invoiceType: t, email }), close())}
        />
      </Sheet>
    </div>
  )
}

function ContractSheet({ o, onDone }: { o: MOrder; onDone: () => void }) {
  return (
    <div className="flex flex-col gap-4">
      <KV
        rows={[
          ["合同编号", o.contract?.no ?? "—"],
          ["采购方", o.side === "sell" ? o.counterpart : ME],
          ["供货方", o.side === "sell" ? ME : o.counterpart],
          ["品类 / 数量", `${o.category} · ${o.qty} 吨`],
          ["单价", `${o.unitPrice.toLocaleString("en-US")} 元/吨`],
          ["合同金额", <span key="a" className="font-semibold">{yuan(o.qty * o.unitPrice)}</span>],
          ["结算方式", o.settle],
        ]}
      />
      <div className="flex">
        <Btn onClick={onDone}>确认签署</Btn>
      </div>
    </div>
  )
}

function ReceiveSheet({ o, did, onDone }: { o: MOrder; did: string; onDone: (n: number) => void }) {
  const d = o.deliveries.find((x) => x.id === did)
  const [val, setVal] = useState(d ? String(d.qty) : "")
  if (!d) return null
  const n = Number(val)
  const valid = val !== "" && Number.isFinite(n) && n > 0 && n <= d.qty * 1.05

  return (
    <div className="flex flex-col gap-4">
      <KV
        rows={[
          ["车牌", d.plate],
          ["发货时间", d.date],
          ["发货重量", `${ton(d.qty)} 吨`],
        ]}
      />
      <label className="flex h-12 items-center gap-3 rounded-xl bg-muted px-4">
        <span className="shrink-0 text-[14px] text-muted-foreground">实收重量</span>
        <input
          inputMode="decimal"
          value={val}
          onChange={(e) => setVal(e.target.value.replace(/[^\d.]/g, ""))}
          className="min-w-0 flex-1 bg-transparent text-right text-[18px] font-semibold tabular-nums outline-none"
          aria-label="实收重量"
        />
        <span className="text-[13px] text-muted-foreground">吨</span>
      </label>
      <div className="flex">
        <Btn disabled={!valid} onClick={() => onDone(Math.round(n * 10) / 10)}>
          确认收货
        </Btn>
      </div>
    </div>
  )
}

function InvoiceSheet({ o, onDone }: { o: MOrder; onDone: (t: "专票" | "普票", email: string) => void }) {
  const [type, setType] = useState<"专票" | "普票">("专票")
  const [email, setEmail] = useState(MY_TAX.email)
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  return (
    <div className="flex flex-col gap-4">
      <Segmented
        items={[
          { key: "专票", label: "增值税专票" },
          { key: "普票", label: "增值税普票" },
        ]}
        value={type}
        onChange={setType}
      />
      <div className="flex flex-col">
        <Field label="开票方">{o.counterpart}</Field>
        <Field label="抬头">{MY_TAX.title}</Field>
        <Field label="税号">
          <span className="tabular-nums">{MY_TAX.taxNo}</span>
        </Field>
        <Field label="金额">
          <span className="font-semibold tabular-nums">{yuan(o.payment?.amount ?? o.qty * o.unitPrice)}</span>
        </Field>
        <Field label="接收邮箱">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-label="接收邮箱"
            className="w-full bg-transparent text-right outline-none"
          />
        </Field>
      </div>
      <div className="flex">
        <Btn disabled={!valid} onClick={() => onDone(type, email)}>
          提交申请
        </Btn>
      </div>
    </div>
  )
}
