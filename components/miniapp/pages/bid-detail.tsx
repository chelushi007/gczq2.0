"use client"

import { useState } from "react"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { yuan } from "@/lib/miniapp-data"
import { ME, lowestQuote, myBidRank, useMini } from "../store"
import { BottomBar, Btn, Card, KV, NumberInput, Price, SectionTitle, Sheet, Stepper, Tag } from "../ui"

const stageIndex: Record<string, number> = { 审核中: 0, 报名中: 0, 竞价中: 1, 待定标: 2, 已成交: 3, 已流标: 3 }

export function BidDetail({ id }: { id: string }) {
  const { state, has, dispatch, pop, setTab } = useMini()
  const b = state.bids.find((x) => x.id === id)
  const [picked, setPicked] = useState<string | null>(null)
  const [sheet, setSheet] = useState<"price" | "deposit" | null>(null)
  const [price, setPrice] = useState(0)

  if (!b) return null
  const mine = b.relation === "mine"
  const rank = myBidRank(b)
  const low = lowestQuote(b)
  const ranked = [...b.quotes].sort((a, c) => a.price - c.price)

  const openPrice = () => {
    setPrice((b.my?.price ?? b.basePrice) - b.step)
    setSheet("price")
  }

  let actions: React.ReactNode = null
  if (mine && has("purchase")) {
    if (b.stage === "审核中")
      actions = (
        <Btn variant="outline" onClick={() => (dispatch({ type: "bid/withdraw", id: b.id }), pop())}>
          撤回
        </Btn>
      )
    if (b.stage === "待定标")
      actions = (
        <Btn disabled={!picked} onClick={() => picked && dispatch({ type: "bid/award", id: b.id, name: picked })}>
          确认中标
        </Btn>
      )
  }
  if (!mine && has("supply")) {
    const my = b.my
    if (b.stage === "报名中" && my?.signup === "未报名")
      actions = <Btn onClick={() => dispatch({ type: "bid/signup", id: b.id })}>立即报名</Btn>
    else if (my?.signup === "通过" && my.deposit === "未缴" && has("finance") && b.stage !== "已成交")
      actions = <Btn onClick={() => setSheet("deposit")}>缴纳保证金 {yuan(b.deposit)}</Btn>
    else if (b.stage === "竞价中" && my?.deposit === "已缴") actions = <Btn onClick={openPrice}>出价</Btn>
    else if (my?.result === "中标") actions = <Btn variant="outline" onClick={() => setTab("orders")}>查看订单</Btn>
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-3 py-3">
        <Card>
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-[16px] font-semibold leading-snug">{b.title}</h2>
            <Tag>{b.my?.result ?? b.stage}</Tag>
          </div>
          <p className="mt-1 text-[12px] text-muted-foreground">
            {b.id} · {mine ? b.region : `${b.mill} · ${b.region}`}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3 rounded-lg bg-muted/60 p-3">
            <div>
              <div className="text-[11px] text-muted-foreground">起拍价</div>
              <Price value={b.basePrice} className="text-[16px]" />
            </div>
            <div>
              <div className="text-[11px] text-muted-foreground">{mine ? "当前最低" : "我的报价"}</div>
              {mine ? (
                low ? <Price value={low} className="text-[16px] text-primary" /> : <span className="text-[16px]">—</span>
              ) : b.my?.price ? (
                <span className="flex items-baseline gap-1.5">
                  <Price value={b.my.price} className="text-[16px] text-primary" />
                  {rank && <span className="text-[11px] text-primary">第{rank}</span>}
                </span>
              ) : (
                <span className="text-[16px]">—</span>
              )}
            </div>
          </div>
          <div className="mt-4">
            <Stepper steps={["报名", "竞价", "定标", "成交"]} current={stageIndex[b.stage]} />
          </div>
        </Card>

        <Card>
          <KV
            rows={[
              ["品类 / 数量", `${b.category} · ${b.qty} 吨`],
              ["报名截止", b.signupEnd],
              ["竞价时间", `${b.bidStart} – ${b.bidEnd.slice(-5)}`],
              ["降价幅度", `${b.step} 元/吨`],
              ["保证金", yuan(b.deposit)],
            ]}
          />
        </Card>

        {!mine && b.my && b.my.signup !== "未报名" && (
          <Card>
            <SectionTitle>我的竞价</SectionTitle>
            <KV
              rows={[
                ["报名", <Tag key="s">{b.my.signup}</Tag>],
                ["保证金", <Tag key="d">{b.my.deposit}</Tag>],
                ["参与家数", `${b.quotes.length + 1} 家`],
              ]}
            />
          </Card>
        )}

        {mine && b.signups.length > 0 && b.stage === "报名中" && (
          <Card className="p-0">
            <div className="px-3.5 pt-3">
              <SectionTitle>报名</SectionTitle>
            </div>
            <ul className="divide-y divide-border">
              {b.signups.map((s) => (
                <li key={s.name} className="flex items-center gap-2 px-3.5 py-3">
                  <span className="flex-1 text-[13px]">{s.name}</span>
                  {s.status === "待审" && has("purchase") ? (
                    <>
                      <Btn size="sm" variant="ghost" onClick={() => dispatch({ type: "bid/review", id: b.id, name: s.name, ok: false })}>
                        驳回
                      </Btn>
                      <Btn size="sm" onClick={() => dispatch({ type: "bid/review", id: b.id, name: s.name, ok: true })}>
                        通过
                      </Btn>
                    </>
                  ) : (
                    <Tag>{s.status}</Tag>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        )}

        {mine && ranked.length > 0 && (
          <Card className="p-0">
            <div className="px-3.5 pt-3">
              <SectionTitle>报价</SectionTitle>
            </div>
            <ul className="divide-y divide-border">
              {ranked.map((q, i) => {
                const selectable = b.stage === "待定标" && has("purchase")
                const isWinner = b.winner === q.name
                const isPicked = picked === q.name
                return (
                  <li key={q.name}>
                    <button
                      disabled={!selectable}
                      onClick={() => setPicked(q.name)}
                      className="flex w-full items-center gap-3 px-3.5 py-3 text-left"
                    >
                      <span
                        className={cn(
                          "flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums",
                          i === 0 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                        )}
                      >
                        {i + 1}
                      </span>
                      <span className="flex-1 text-[13px]">{q.name}</span>
                      <Price value={q.price} className="text-[14px]" />
                      {isWinner && <Tag tone="green">中标</Tag>}
                      {selectable && (
                        <span
                          className={cn(
                            "flex size-5 items-center justify-center rounded-full border",
                            isPicked ? "border-primary bg-primary text-primary-foreground" : "border-border",
                          )}
                        >
                          {isPicked && <Check className="size-3" />}
                        </span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          </Card>
        )}

        {!mine && b.winner && (
          <Card>
            <KV rows={[["中标单位", b.winner === ME ? `${ME}（本企业）` : b.winner]]} />
          </Card>
        )}
      </div>

      {actions && <BottomBar>{actions}</BottomBar>}

      <Sheet open={sheet === "deposit"} title="缴纳保证金" onClose={() => setSheet(null)}>
        <div className="flex flex-col items-center gap-1 pb-5 pt-2">
          <span className="text-[12px] text-muted-foreground">{b.title}</span>
          <span className="text-[28px] font-semibold tabular-nums">{yuan(b.deposit)}</span>
        </div>
        <div className="flex">
          <Btn onClick={() => (dispatch({ type: "bid/deposit", id: b.id }), setSheet(null))}>确认支付</Btn>
        </div>
      </Sheet>

      <Sheet open={sheet === "price"} title="出价" onClose={() => setSheet(null)}>
        <div className="flex flex-col gap-4">
          <div className="flex justify-between text-[12px] text-muted-foreground">
            <span>起拍 {b.basePrice.toLocaleString("en-US")}</span>
            <span>每次 −{b.step}</span>
          </div>
          <NumberInput
            value={price}
            onChange={setPrice}
            step={b.step}
            max={(b.my?.price ?? b.basePrice) - b.step}
            min={1}
            suffix="元/吨"
          />
          <div className="flex justify-between text-[13px]">
            <span className="text-muted-foreground">预计金额</span>
            <span className="font-semibold tabular-nums">{yuan(price * b.qty)}</span>
          </div>
          <div className="flex">
            <Btn
              disabled={price >= (b.my?.price ?? b.basePrice)}
              onClick={() => (dispatch({ type: "bid/price", id: b.id, price }), setSheet(null))}
            >
              确认出价
            </Btn>
          </div>
        </div>
      </Sheet>
    </div>
  )
}
