"use client"

import { useState } from "react"
import { Receipt, Building2, ShieldCheck, Settings, MapPin, Store, Check, Plus, LogOut, Pencil, Trash2 } from "lucide-react"
import { SITE_CATEGORIES, yuan, type MAddress, type MSite } from "@/lib/miniapp-data"
import { cn } from "@/lib/utils"
import { orderVisible, useMini, type Route } from "../store"
import { BottomBar, Btn, Card, Cell, Empty, Field, KV, Sheet, Switch, Tag, TextInput } from "../ui"

export function MeTab() {
  const { has, push, account, state } = useMini()
  if (!account) return null

  type Item = { label: string; icon: React.ComponentType<{ className?: string }>; route: Route; value?: string }
  const items: Item[] = [
    { label: "收货地址", icon: MapPin, route: { name: "addresses" }, value: `${state.addresses.length}` },
    ...(has("supply") ? [{ label: "我的网点", icon: Store, route: { name: "sites" } as Route, value: `${state.sites.length}` }] : []),
    ...(has("finance") ? [{ label: "发票", icon: Receipt, route: { name: "invoices" } as Route }] : []),
    ...(has("purchase") && account.kind === "企业" ? [{ label: "合作基地", icon: Building2, route: { name: "bases" } as Route }] : []),
  ]

  const q = account.reverseQuota
  const remain = q ? q.total - q.used : 0

  return (
    <div className="flex flex-col gap-3 px-3 pt-3">
      <Card className="flex items-center gap-3 p-4">
        <span className="flex size-12 items-center justify-center rounded-full bg-primary text-[18px] font-semibold text-primary-foreground">
          {account.name.slice(0, 1)}
        </span>
        <div className="flex flex-1 flex-col">
          <span className="text-[16px] font-semibold">{account.name}</span>
          <span className="mt-0.5 flex items-center gap-1 text-[12px] text-muted-foreground">
            <ShieldCheck className="size-3.5 text-primary" />
            {account.kind === "企业" ? `已认证企业 · ${account.user}` : `已实名 · ${account.phone}`}
          </span>
        </div>
      </Card>

      {q && (
        <Card>
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-semibold">反向开票额度</span>
            <span className="text-[12px] text-muted-foreground">{q.year} 年度</span>
          </div>
          <div className="mt-3 flex items-end justify-between">
            <span className="flex flex-col gap-0.5">
              <span className="text-[11px] text-muted-foreground">剩余额度</span>
              <span className="text-[22px] font-semibold tabular-nums text-primary">{yuan(remain)}</span>
            </span>
            <span className="text-[12px] tabular-nums text-muted-foreground">总额度 {yuan(q.total)}</span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary" style={{ width: `${Math.round((q.used / q.total) * 100)}%` }} />
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] tabular-nums text-muted-foreground">
            <span>已用 {yuan(q.used)}</span>
            <span>{Math.round((q.used / q.total) * 100)}%</span>
          </div>
        </Card>
      )}

      <Card className="divide-y divide-border p-0">
        {items.map((it) => (
          <Cell
            key={it.label}
            label={it.label}
            value={it.value}
            icon={<it.icon className="size-4.5 text-primary" />}
            onClick={() => push(it.route)}
          />
        ))}
      </Card>

      <Card className="p-0">
        <Cell label="设置" icon={<Settings className="size-4.5 text-muted-foreground" />} onClick={() => push({ name: "settings" })} />
      </Card>
    </div>
  )
}

/* ---------------- 设置 ---------------- */
export function SettingsPage() {
  const { account, accounts, switchAccount, logout } = useMini()
  const [switching, setSwitching] = useState(false)
  const [confirmOut, setConfirmOut] = useState(false)
  if (!account) return null

  return (
    <div className="relative flex h-full flex-col">
      <div className="flex flex-1 flex-col gap-3 px-3 py-3">
        <Card className="p-0">
          <Cell label="当前账号" value={account.name} onClick={() => setSwitching(true)} />
          <div className="border-t border-border" />
          <Cell label="手机号" value={account.phone} />
        </Card>
        <Card className="p-0">
          <Cell label="切换账号" onClick={() => setSwitching(true)} />
        </Card>
        <button
          onClick={() => setConfirmOut(true)}
          className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-card text-[14px] text-red-600 active:bg-muted/60"
        >
          <LogOut className="size-4" />
          退出登录
        </button>
      </div>

      <Sheet open={switching} title="切换账号" onClose={() => setSwitching(false)}>
        <ul className="flex flex-col gap-2">
          {accounts.map((a) => {
            const active = a.id === account.id
            return (
              <li key={a.id}>
                <button
                  onClick={() => {
                    setSwitching(false)
                    if (!active) switchAccount(a.id)
                  }}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left",
                    active ? "border-primary bg-primary/5" : "border-border",
                  )}
                >
                  <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-[14px] font-semibold text-primary">
                    {a.name.slice(0, 1)}
                  </span>
                  <span className="flex flex-1 flex-col">
                    <span className="text-[14px] font-medium">{a.name}</span>
                    <span className="text-[12px] text-muted-foreground">
                      {a.kind} · {a.phone}
                    </span>
                  </span>
                  {active && <Check className="size-4 text-primary" />}
                </button>
              </li>
            )
          })}
        </ul>
      </Sheet>

      <Sheet open={confirmOut} title="退出登录" onClose={() => setConfirmOut(false)}>
        <div className="flex flex-col gap-4">
          <KV rows={[["当前账号", account.name]]} />
          <div className="flex gap-2.5">
            <Btn variant="ghost" onClick={() => setConfirmOut(false)}>
              取消
            </Btn>
            <Btn onClick={logout} className="bg-red-600">
              退出
            </Btn>
          </div>
        </div>
      </Sheet>
    </div>
  )
}

/* ---------------- 收货地址 ---------------- */
export function AddressesPage() {
  const { state, push, dispatch } = useMini()
  const [removing, setRemoving] = useState<MAddress | null>(null)

  return (
    <div className="relative flex h-full flex-col">
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto px-3 py-3">
        {state.addresses.length === 0 && <Empty />}
        {state.addresses.map((a) => (
          <Card key={a.id} className="p-0">
            <div className="px-3.5 pb-3 pt-3.5">
              <div className="flex items-center gap-2">
                <span className="text-[14px] font-medium">{a.name}</span>
                <span className="text-[13px] tabular-nums text-muted-foreground">{a.phone}</span>
                {a.isDefault && <Tag tone="blue">默认</Tag>}
              </div>
              <div className="mt-1.5 text-[13px] leading-relaxed text-foreground/80">
                {a.region} {a.detail}
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-border px-3.5 py-2">
              <button
                onClick={() => dispatch({ type: "address/default", id: a.id })}
                disabled={a.isDefault}
                className="flex items-center gap-1.5 text-[12px] text-muted-foreground"
              >
                <span
                  className={cn(
                    "flex size-4 items-center justify-center rounded-full border",
                    a.isDefault ? "border-primary bg-primary text-primary-foreground" : "border-border",
                  )}
                >
                  {a.isDefault && <Check className="size-3" />}
                </span>
                默认地址
              </button>
              <span className="flex gap-4 text-[12px] text-muted-foreground">
                <button onClick={() => push({ name: "address-edit", id: a.id })} className="flex items-center gap-1">
                  <Pencil className="size-3.5" />
                  编辑
                </button>
                <button onClick={() => setRemoving(a)} className="flex items-center gap-1">
                  <Trash2 className="size-3.5" />
                  删除
                </button>
              </span>
            </div>
          </Card>
        ))}
      </div>
      <BottomBar>
        <Btn onClick={() => push({ name: "address-edit" })}>
          <Plus className="mr-1 size-4" />
          新增地址
        </Btn>
      </BottomBar>

      <Sheet open={!!removing} title="删除地址" onClose={() => setRemoving(null)}>
        {removing && (
          <div className="flex flex-col gap-4">
            <KV rows={[["收货人", removing.name], ["地址", `${removing.region} ${removing.detail}`]]} />
            <div className="flex gap-2.5">
              <Btn variant="ghost" onClick={() => setRemoving(null)}>
                取消
              </Btn>
              <Btn
                className="bg-red-600"
                onClick={() => {
                  dispatch({ type: "address/remove", id: removing.id })
                  setRemoving(null)
                }}
              >
                删除
              </Btn>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  )
}

export function AddressEditPage({ id }: { id?: string }) {
  const { state, dispatch, pop } = useMini()
  const origin = state.addresses.find((a) => a.id === id)
  const [form, setForm] = useState<MAddress>(
    origin ?? { id: `A${Date.now()}`, name: "", phone: "", region: "", detail: "", isDefault: state.addresses.length === 0 },
  )
  const set = <K extends keyof MAddress>(k: K, v: MAddress[K]) => setForm((f) => ({ ...f, [k]: v }))
  const valid = form.name.trim() && /^1\d{10}$|\*/.test(form.phone.trim()) && form.region.trim() && form.detail.trim()

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-3 py-3">
        <Card className="px-3.5 py-0">
          <Field label="收货人">
            <TextInput label="收货人" value={form.name} onChange={(v) => set("name", v)} placeholder="姓名" />
          </Field>
          <Field label="手机号">
            <TextInput label="手机号" inputMode="tel" value={form.phone} onChange={(v) => set("phone", v)} placeholder="11 位手机号" />
          </Field>
          <Field label="所在地区">
            <TextInput label="所在地区" value={form.region} onChange={(v) => set("region", v)} placeholder="省 市 区" />
          </Field>
          <Field label="详细地址">
            <TextInput label="详细地址" value={form.detail} onChange={(v) => set("detail", v)} placeholder="街道、门牌号" />
          </Field>
        </Card>
        <Card className="flex items-center justify-between">
          <span className="text-[14px]">设为默认地址</span>
          <Switch label="设为默认地址" checked={form.isDefault} onChange={(v) => set("isDefault", v)} />
        </Card>
      </div>
      <BottomBar>
        <Btn
          disabled={!valid}
          onClick={() => {
            dispatch({ type: "address/save", item: { ...form, name: form.name.trim(), detail: form.detail.trim() } })
            pop()
          }}
        >
          保存
        </Btn>
      </BottomBar>
    </div>
  )
}

/* ---------------- 我的网点 ---------------- */
export function SitesPage() {
  const { state, push } = useMini()
  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto px-3 py-3">
        {state.sites.length === 0 && <Empty />}
        {state.sites.map((s) => (
          <Card key={s.id} onClick={() => push({ name: "site-edit", id: s.id })}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[14px] font-medium">{s.name}</span>
              <Tag tone={s.status === "营业中" ? "green" : "gray"}>{s.status}</Tag>
            </div>
            <div className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
              {s.region} {s.detail}
            </div>
            <div className="mt-2.5 flex items-center justify-between border-t border-border pt-2.5 text-[12px]">
              <span className="flex flex-wrap gap-1">
                {s.categories.map((c) => (
                  <Tag key={c} tone="gray">
                    {c}
                  </Tag>
                ))}
              </span>
              <span className="tabular-nums text-muted-foreground">
                {s.contact} {s.phone}
              </span>
            </div>
          </Card>
        ))}
      </div>
      <BottomBar>
        <Btn onClick={() => push({ name: "site-edit" })}>
          <Plus className="mr-1 size-4" />
          新增网点
        </Btn>
      </BottomBar>
    </div>
  )
}

export function SiteEditPage({ id }: { id?: string }) {
  const { state, dispatch, pop } = useMini()
  const origin = state.sites.find((s) => s.id === id)
  const [form, setForm] = useState<MSite>(
    origin ?? { id: `S${Date.now()}`, name: "", region: "", detail: "", contact: "", phone: "", categories: [], status: "营业中" },
  )
  const [removing, setRemoving] = useState(false)
  const set = <K extends keyof MSite>(k: K, v: MSite[K]) => setForm((f) => ({ ...f, [k]: v }))
  const toggleCat = (c: string) =>
    set("categories", form.categories.includes(c) ? form.categories.filter((x) => x !== c) : [...form.categories, c])
  const valid =
    form.name.trim() && form.region.trim() && form.detail.trim() && form.contact.trim() && form.phone.trim() && form.categories.length > 0

  return (
    <div className="relative flex h-full flex-col">
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-3 py-3">
        <Card className="px-3.5 py-0">
          <Field label="网点名称">
            <TextInput label="网点名称" value={form.name} onChange={(v) => set("name", v)} placeholder="如：城东回收点" />
          </Field>
          <Field label="所在地区">
            <TextInput label="所在地区" value={form.region} onChange={(v) => set("region", v)} placeholder="省 市 区" />
          </Field>
          <Field label="详细地址">
            <TextInput label="详细地址" value={form.detail} onChange={(v) => set("detail", v)} placeholder="街道、门牌号" />
          </Field>
          <Field label="联系人">
            <TextInput label="联系人" value={form.contact} onChange={(v) => set("contact", v)} placeholder="姓名" />
          </Field>
          <Field label="联系电话">
            <TextInput label="联系电话" inputMode="tel" value={form.phone} onChange={(v) => set("phone", v)} placeholder="手机号" />
          </Field>
        </Card>

        <Card>
          <div className="text-[14px]">经营品类</div>
          <div className="mt-3 flex flex-wrap gap-2">
            {SITE_CATEGORIES.map((c) => {
              const on = form.categories.includes(c)
              return (
                <button
                  key={c}
                  onClick={() => toggleCat(c)}
                  aria-pressed={on}
                  className={cn(
                    "rounded-full border px-3 py-1 text-[12px]",
                    on ? "border-primary bg-primary/10 text-primary" : "border-border text-foreground/80",
                  )}
                >
                  {c}
                </button>
              )
            })}
          </div>
        </Card>

        <Card className="flex items-center justify-between">
          <span className="text-[14px]">营业中</span>
          <Switch label="营业中" checked={form.status === "营业中"} onChange={(v) => set("status", v ? "营业中" : "已停用")} />
        </Card>

        {origin && (
          <button onClick={() => setRemoving(true)} className="h-11 rounded-xl bg-card text-[14px] text-red-600 active:bg-muted/60">
            删除网点
          </button>
        )}
      </div>
      <BottomBar>
        <Btn
          disabled={!valid}
          onClick={() => {
            dispatch({ type: "site/save", item: { ...form, name: form.name.trim() } })
            pop()
          }}
        >
          保存
        </Btn>
      </BottomBar>

      <Sheet open={removing} title="删除网点" onClose={() => setRemoving(false)}>
        <div className="flex flex-col gap-4">
          <KV rows={[["网点", form.name], ["地址", `${form.region} ${form.detail}`]]} />
          <div className="flex gap-2.5">
            <Btn variant="ghost" onClick={() => setRemoving(false)}>
              取消
            </Btn>
            <Btn
              className="bg-red-600"
              onClick={() => {
                dispatch({ type: "site/remove", id: form.id })
                setRemoving(false)
                pop()
              }}
            >
              删除
            </Btn>
          </div>
        </div>
      </Sheet>
    </div>
  )
}

/* ---------------- 发票 / 合作基地 ---------------- */
export function InvoicesPage() {
  const { state, has, push } = useMini()
  const list = state.orders.filter((o) => o.invoice && orderVisible(o, has))
  if (!list.length) return <Empty />
  return (
    <div className="flex flex-col gap-2 px-3 py-3">
      {list.map((o) => (
        <Card key={o.id} onClick={() => push({ name: "order", id: o.id })}>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[13px] font-medium">{o.side === "buy" ? o.counterpart : o.invoice!.title}</span>
            <Tag>{o.invoice!.state}</Tag>
          </div>
          <div className="mt-2 flex items-end justify-between">
            <span className="text-[12px] text-muted-foreground">
              {o.side === "buy" ? "进项" : "销项"} · {o.invoice!.type} · {o.invoice!.appliedAt}
            </span>
            <span className="text-[15px] font-semibold tabular-nums">{yuan(o.payment?.amount ?? o.qty * o.unitPrice)}</span>
          </div>
        </Card>
      ))}
    </div>
  )
}

export function BasesPage() {
  const { state } = useMini()
  return (
    <div className="flex flex-col gap-2 px-3 py-3">
      {state.bases.map((b) => (
        <Card key={b.id}>
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-medium">{b.name}</span>
            <Tag>{b.status}</Tag>
          </div>
          <div className="mt-1 text-[12px] text-muted-foreground">
            {b.region} · {b.category}
          </div>
        </Card>
      ))}
    </div>
  )
}
