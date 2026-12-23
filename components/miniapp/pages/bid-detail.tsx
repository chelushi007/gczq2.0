"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { photosOf, yuan, type BidStage } from "@/lib/miniapp-data"
import { canSignup, lowestQuote, myBidRank, useMini, ME } from "../store"
import { Block, BottomBar, Btn, Card, Gallery, KV, Price, Sheet, Stepper, Tag } from "../ui"
import { RelatedOrders } from "./related-orders"

const stageIndex: Record<BidStage, number> = { 审核中: 0, 报名中: 0, 竞价中: 1, 待定标: 2, 已成交: 4, 已流标: 4 }

export function BidDetail({ id }: { id: string }) {
  const { state, has, dispatch } = useMini()
  const [open, setOpen] = useState(false)
  const b = state.bids.find((x) => x.id === id)
  if (!b) return null

  const mine = b.relation === "mine"
  const low = lowestQuote(b)
  const rank = myBidRank(b)
  const signable = canSignup(b, has)
  const signed = b.relation === "joined"
  const ranking = [...b.quotes, ...(b.my?.price ? [{ name: ME, price: b.my.price }] : [])].sort((x, y) => x.price - y.price)

  return (
    <div className="relative flex h-full flex-col">
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-3 py-3">
        <Card>
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-[16px] font-semibold leading-snug">{b.title}</h2>
            <Tag>{b.my?.result ?? b.stage}</Tag>
          </div>
          <div className="mt-1 text-[12px] text-muted-foreground">
            {b.id} · {mine ? b.region : `${b.mill} · ${b.region}`}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-muted px-3 py-2.5">
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] text-muted-foreground">起拍价</span>
              <Price value={b.basePrice} className="text-[17px]" />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] text-muted-foreground">{mine ? "当前最低" : "我的报价"}</span>
              {mine ? (
                low ? <Price value={low} className="text-[17px] text-primary" /> : <span className="text-[17px] text-muted-foreground">—</span>
              ) : b.my?.price ? (
                <Price value={b.my.price} className="text-[17px] text-primary" />
              ) : (
                <span className="text-[17px] text-muted-foreground">—</span>
              )}
            </div>
          </div>

          <div className="mt-4">
            <Stepper steps={["报名", "竞价", "定标", "成交"]} current={stageIndex[b.stage]} />
          </div>
        </Card>

        {signed && (
          <Block title="我的参与">
            <KV
              rows={[
                ["报名状态", <Tag key="s" tone="green">已报名</Tag>],
                ["报名时间", b.my?.signedAt ?? "—"],
                ["我的报价", b.my?.price ? `${b.my.price.toLocaleString("en-US")} 元/吨` : "—"],
                ["当前排名", rank ? `第 ${rank} 名` : "—"],
                ...(b.my?.result ? ([["竞价结果", <Tag key="r">{b.my.result}</Tag>]] as [string, React.ReactNode][]) : []),
              ]}
            />
          </Block>
        )}

        <Block title="物资图片">
          <Gallery images={photosOf(b.category)} title={b.title} />
        </Block>

        <Block title="需求信息">
          <KV
            rows={[
              ["品类", b.category],
              ["数量", `${b.qty} 吨`],
              ["加价幅度", `${b.step} 元/吨`],
              ["保证金", yuan(b.deposit)],
              ["报名截止", b.signupEnd],
              ["竞价时间", `${b.bidStart} – ${b.bidEnd.slice(-5)}`],
              ["交付期限", b.deliverBy],
              ["结算方式", b.settle],
              ["发布时间", b.publishedAt],
            ]}
          />
        </Block>

        {mine && b.signups.length > 0 && (
          <Block title="报名企业" extra={<span className="text-[12px] text-muted-foreground">{b.signups.length} 家</span>}>
            <ul className="flex flex-col divide-y divide-border">
              {b.signups.map((n) => (
                <li key={n} className="py-2.5 text-[13px] first:pt-0 last:pb-0">
                  {n}
                </li>
              ))}
            </ul>
          </Block>
        )}

        {ranking.length > 0 && (mine || signed) && (
          <Block title="报价排名">
            <ol className="flex flex-col divide-y divide-border">
              {ranking.map((q, i) => {
                const isMe = q.name === ME
                const isWinner = b.winner === q.name || (mine && b.stage === "已成交" && i === 0)
                return (
                  <li key={q.name} className="flex items-center gap-2.5 py-2.5 first:pt-0 last:pb-0">
                    <span
                      className={cn(
                        "flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums",
                        i === 0 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                      )}
                    >
                      {i + 1}
                    </span>
                    <span className={cn("flex-1 truncate text-[13px]", isMe && "font-semibold text-primary")}>
                      {mine || isMe ? q.name : `供应商 ${String.fromCharCode(65 + i)}`}
                    </span>
                    {isWinner && <Tag tone="green">中标</Tag>}
                    <Price value={q.price} className="text-[14px]" />
                  </li>
                )
              })}
            </ol>
          </Block>
        )}

        <RelatedOrders sourceId={b.id} />
      </div>

      {(signable || (signed && b.stage === "报名中")) && (
        <BottomBar>
          {signable ? <Btn onClick={() => setOpen(true)}>报名</Btn> : <Btn disabled>已报名</Btn>}
        </BottomBar>
      )}

      <Sheet open={open} title="确认报名" onClose={() => setOpen(false)}>
        <div className="flex flex-col gap-4">
          <KV
            rows={[
              ["需求", b.title],
              ["报名企业", ME],
              ["保证金", yuan(b.deposit)],
              ["报名截止", b.signupEnd],
              ["竞价时间", `${b.bidStart} – ${b.bidEnd.slice(-5)}`],
            ]}
          />
          <div className="flex">
            <Btn
              onClick={() => {
                dispatch({ type: "bid/signup", id: b.id })
                setOpen(false)
              }}
            >
              确认报名
            </Btn>
          </div>
        </div>
      </Sheet>
    </div>
  )
}
