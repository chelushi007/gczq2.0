"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { cn } from "@/lib/utils"

export type Tone = "blue" | "amber" | "green" | "gray" | "red"

const toneCls: Record<Tone, string> = {
  blue: "bg-primary/10 text-primary",
  amber: "bg-amber-50 text-amber-700",
  green: "bg-emerald-50 text-emerald-700",
  gray: "bg-muted text-muted-foreground",
  red: "bg-red-50 text-red-600",
}

export function stageTone(s: string): Tone {
  if (["竞价中", "挂单中", "报名中"].includes(s)) return "blue"
  if (["待定标", "审核中", "待确认", "待审", "待回复", "待开票", "待审核", "已邀请"].includes(s)) return "amber"
  if (["已成交", "已完成", "已确认", "通过", "已接受", "已开票", "合作中", "中标", "已认证", "已开具"].includes(s))
    return "green"
  if (["已拒绝", "驳回", "已流标"].includes(s)) return "red"
  return "gray"
}

export function Tag({ children, tone }: { children: React.ReactNode; tone?: Tone }) {
  const t = tone ?? stageTone(String(children))
  return (
    <span className={cn("inline-flex shrink-0 items-center rounded px-1.5 py-0.5 text-[11px] font-medium leading-4", toneCls[t])}>
      {children}
    </span>
  )
}

/* 微信原生导航栏：标题居中，右侧胶囊按钮 */
export function NavBar({
  title,
  onBack,
  tone = "light",
}: {
  title: string
  onBack?: () => void
  tone?: "light" | "brand"
}) {
  return (
    <div
      className={cn(
        "relative flex h-11 shrink-0 items-center justify-center px-3",
        tone === "brand" ? "bg-primary text-primary-foreground" : "bg-card text-foreground",
      )}
    >
      {onBack && (
        <button onClick={onBack} aria-label="返回" className="absolute left-2 flex size-8 items-center justify-center">
          <ChevronLeft className="size-5" />
        </button>
      )}
      <span className="max-w-[180px] truncate text-[15px] font-semibold">{title}</span>
      <Capsule tone={tone} />
    </div>
  )
}

export function Capsule({ tone, inline }: { tone: "light" | "brand"; inline?: boolean }) {
  return (
    <div
      aria-hidden
      className={cn(
        "flex h-7 w-[84px] shrink-0 items-center rounded-full border",
        !inline && "absolute right-2",
        tone === "brand" ? "border-primary-foreground/30 bg-primary-foreground/10" : "border-border bg-card",
      )}
    >
      <span className="flex flex-1 items-center justify-center gap-[3px]">
        <i className="size-1 rounded-full bg-current" />
        <i className="size-1.5 rounded-full bg-current" />
        <i className="size-1 rounded-full bg-current" />
      </span>
      <span className={cn("h-4 w-px", tone === "brand" ? "bg-primary-foreground/30" : "bg-border")} />
      <span className="flex flex-1 items-center justify-center">
        <span className="flex size-4 items-center justify-center rounded-full border-2 border-current">
          <i className="size-1 rounded-full bg-current" />
        </span>
      </span>
    </div>
  )
}

export function Card({ className, children, onClick }: { className?: string; children: React.ReactNode; onClick?: () => void }) {
  const Comp = onClick ? "button" : "div"
  return (
    <Comp
      onClick={onClick}
      className={cn("block w-full rounded-xl bg-card p-3.5 text-left", onClick && "active:bg-muted/60", className)}
    >
      {children}
    </Comp>
  )
}

export function SectionTitle({ children, extra }: { children: React.ReactNode; extra?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-1 pb-2 pt-1">
      <h3 className="text-[14px] font-semibold text-foreground">{children}</h3>
      {extra}
    </div>
  )
}

export function KV({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="flex flex-col gap-2.5">
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-start justify-between gap-4 text-[13px]">
          <dt className="shrink-0 text-muted-foreground">{k}</dt>
          <dd className="text-right text-foreground">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Cell({
  label,
  value,
  onClick,
  icon,
}: {
  label: string
  value?: React.ReactNode
  onClick?: () => void
  icon?: React.ReactNode
}) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3 px-3.5 py-3.5 text-left active:bg-muted/60">
      {icon}
      <span className="flex-1 text-[14px] text-foreground">{label}</span>
      {value !== undefined && <span className="text-[13px] text-muted-foreground">{value}</span>}
      <ChevronRight className="size-4 text-muted-foreground/60" />
    </button>
  )
}

export function Segmented<T extends string>({
  items,
  value,
  onChange,
}: {
  items: { key: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div role="tablist" className="flex rounded-lg bg-muted p-0.5">
      {items.map((it) => (
        <button
          key={it.key}
          role="tab"
          aria-selected={value === it.key}
          onClick={() => onChange(it.key)}
          className={cn(
            "flex-1 rounded-md py-1.5 text-[13px] transition-colors",
            value === it.key ? "bg-card font-semibold text-foreground shadow-sm" : "text-muted-foreground",
          )}
        >
          {it.label}
        </button>
      ))}
    </div>
  )
}

export function Chips<T extends string>({
  items,
  value,
  onChange,
}: {
  items: { key: T; label: string; count?: number }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div className="flex gap-2 overflow-x-auto">
      {items.map((it) => (
        <button
          key={it.key}
          onClick={() => onChange(it.key)}
          className={cn(
            "shrink-0 rounded-full px-3 py-1 text-[12px] transition-colors",
            value === it.key ? "bg-primary text-primary-foreground" : "bg-card text-foreground/80",
          )}
        >
          {it.label}
          {it.count !== undefined && <span className="ml-1 opacity-70">{it.count}</span>}
        </button>
      ))}
    </div>
  )
}

export function BottomBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex shrink-0 items-center gap-2.5 border-t border-border bg-card px-3.5 pb-6 pt-2.5">{children}</div>
  )
}

export function Btn({
  children,
  onClick,
  variant = "primary",
  size = "lg",
  disabled,
  className,
}: {
  children: React.ReactNode
  onClick?: () => void
  variant?: "primary" | "ghost" | "outline"
  size?: "lg" | "sm"
  disabled?: boolean
  className?: string
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex items-center justify-center rounded-full font-medium transition-opacity disabled:opacity-40",
        size === "lg" ? "h-10 flex-1 text-[15px]" : "h-7 px-3 text-[12px]",
        variant === "primary" && "bg-primary text-primary-foreground active:opacity-80",
        variant === "outline" && "border border-border bg-card text-foreground active:bg-muted",
        variant === "ghost" && "bg-muted text-foreground active:opacity-80",
        className,
      )}
    >
      {children}
    </button>
  )
}

export function Sheet({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean
  title: string
  onClose: () => void
  children: React.ReactNode
}) {
  if (!open) return null
  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end">
      <button aria-label="关闭" onClick={onClose} className="absolute inset-0 bg-foreground/40" />
      <div className="relative rounded-t-2xl bg-card pb-6 animate-in slide-in-from-bottom duration-200">
        <div className="flex h-12 items-center justify-center border-b border-border">
          <span className="text-[15px] font-semibold">{title}</span>
          <button onClick={onClose} aria-label="关闭" className="absolute right-3 flex size-8 items-center justify-center">
            <X className="size-4 text-muted-foreground" />
          </button>
        </div>
        <div className="px-4 pt-4">{children}</div>
      </div>
    </div>
  )
}

export function Stepper({ steps, current }: { steps: readonly string[]; current: number }) {
  return (
    <ol className="flex items-start">
      {steps.map((s, i) => {
        const done = i < current
        const active = i === current
        return (
          <li key={s} className="flex flex-1 flex-col items-center gap-1.5">
            <div className="flex w-full items-center">
              <span className={cn("h-px flex-1", i === 0 ? "bg-transparent" : done || active ? "bg-primary" : "bg-border")} />
              <span
                className={cn(
                  "flex size-5 items-center justify-center rounded-full text-[10px] font-semibold",
                  done && "bg-primary text-primary-foreground",
                  active && "border-2 border-primary bg-card text-primary",
                  !done && !active && "bg-muted text-muted-foreground",
                )}
              >
                {i + 1}
              </span>
              <span className={cn("h-px flex-1", i === steps.length - 1 ? "bg-transparent" : done ? "bg-primary" : "bg-border")} />
            </div>
            <span className={cn("text-[11px]", active ? "font-semibold text-primary" : done ? "text-foreground" : "text-muted-foreground")}>
              {s}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export function Block({
  title,
  extra,
  children,
  className,
}: {
  title: string
  extra?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section className={cn("rounded-xl bg-card", className)}>
      <header className="flex items-center justify-between px-3.5 pb-2 pt-3">
        <h3 className="text-[14px] font-semibold text-foreground">{title}</h3>
        {extra}
      </header>
      <div className="px-3.5 pb-3.5">{children}</div>
    </section>
  )
}

export function Timeline({ items }: { items: { label: string; time?: string; done: boolean }[] }) {
  return (
    <ol className="flex flex-col">
      {items.map((it, i) => {
        const last = i === items.length - 1
        const active = !it.done && (i === 0 || items[i - 1].done)
        return (
          <li key={it.label} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "mt-1 size-2 shrink-0 rounded-full",
                  it.done ? "bg-primary" : active ? "bg-card ring-2 ring-primary" : "bg-border",
                )}
              />
              {!last && <span className={cn("w-px flex-1", it.done ? "bg-primary/60" : "bg-border")} />}
            </div>
            <div className={cn("flex flex-1 items-start justify-between gap-2 text-[13px]", !last && "pb-3.5")}>
              <span className={active ? "font-semibold text-foreground" : it.done ? "text-foreground" : "text-muted-foreground"}>
                {it.label}
              </span>
              {it.time && <span className="tabular-nums text-muted-foreground">{it.time}</span>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-4 border-b border-border text-[14px] last:border-b-0">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <div className="flex min-w-0 flex-1 justify-end text-right text-foreground">{children}</div>
    </div>
  )
}

export function TextInput({
  value,
  onChange,
  placeholder,
  label,
  inputMode,
}: {
  value: string
  onChange: (v: string) => void
  placeholder: string
  label: string
  inputMode?: "text" | "tel"
}) {
  return (
    <input
      aria-label={label}
      value={value}
      inputMode={inputMode}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full min-w-0 bg-transparent text-right text-[14px] text-foreground outline-none placeholder:text-muted-foreground/60"
    />
  )
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn("relative h-6 w-10 shrink-0 rounded-full transition-colors", checked ? "bg-primary" : "bg-border")}
    >
      <span
        className={cn(
          "absolute left-0 top-0.5 size-5 rounded-full bg-card shadow transition-transform",
          checked ? "translate-x-[18px]" : "translate-x-0.5",
        )}
      />
    </button>
  )
}

export function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-[12px] text-muted-foreground">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-primary" />
      {children}
    </label>
  )
}

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [view, setView] = useState<number | null>(null)
  return (
    <>
      <div className="flex gap-2 overflow-x-auto">
        {images.map((src, i) => (
          <button
            key={src + i}
            onClick={() => setView(i)}
            className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted active:opacity-80"
            aria-label={`查看${title}图片 ${i + 1}`}
          >
            <img src={src || "/placeholder.svg"} alt="" className="size-full object-cover" />
          </button>
        ))}
      </div>
      {view !== null && (
        <div className="absolute inset-0 z-50 flex flex-col bg-foreground">
          <div className="flex h-11 items-center justify-between px-3 text-[13px] text-background">
            <span className="tabular-nums">
              {view + 1} / {images.length}
            </span>
            <button onClick={() => setView(null)} aria-label="关闭" className="flex size-8 items-center justify-center">
              <X className="size-5" />
            </button>
          </div>
          <div className="relative flex flex-1 items-center">
            <img src={images[view] || "/placeholder.svg"} alt={`${title}图片 ${view + 1}`} className="max-h-full w-full object-contain" />
            {view > 0 && (
              <button
                onClick={() => setView(view - 1)}
                aria-label="上一张"
                className="absolute left-2 flex size-8 items-center justify-center rounded-full bg-background/20 text-background"
              >
                <ChevronLeft className="size-5" />
              </button>
            )}
            {view < images.length - 1 && (
              <button
                onClick={() => setView(view + 1)}
                aria-label="下一张"
                className="absolute right-2 flex size-8 items-center justify-center rounded-full bg-background/20 text-background"
              >
                <ChevronRight className="size-5" />
              </button>
            )}
          </div>
          <div className="h-16" />
        </div>
      )}
    </>
  )
}

export function Empty() {
  return <div className="py-16 text-center text-[13px] text-muted-foreground">暂无数据</div>
}

export function Price({ value, unit = "/吨", className }: { value: number; unit?: string; className?: string }) {
  return (
    <span className={cn("font-semibold tabular-nums", className)}>
      <span className="text-[0.7em]">¥</span>
      {value.toLocaleString("en-US")}
      <span className="ml-0.5 text-[11px] font-normal text-muted-foreground">{unit}</span>
    </span>
  )
}

export function NumberInput({
  value,
  onChange,
  step,
  min,
  max,
  suffix,
}: {
  value: number
  onChange: (n: number) => void
  step: number
  min?: number
  max?: number
  suffix: string
}) {
  const clamp = (n: number) => Math.max(min ?? -Infinity, Math.min(max ?? Infinity, n))
  return (
    <div className="flex h-12 items-center rounded-xl bg-muted">
      <button
        onClick={() => onChange(clamp(value - step))}
        className="flex h-full w-12 items-center justify-center text-xl text-foreground"
        aria-label="减少"
      >
        −
      </button>
      <input
        inputMode="numeric"
        value={value}
        onChange={(e) => {
          const n = Number(e.target.value.replace(/\D/g, ""))
          if (!Number.isNaN(n)) onChange(n)
        }}
        onBlur={() => onChange(clamp(value))}
        className="min-w-0 flex-1 bg-transparent text-center text-xl font-semibold tabular-nums outline-none"
      />
      <span className="pr-1 text-[12px] text-muted-foreground">{suffix}</span>
      <button
        onClick={() => onChange(clamp(value + step))}
        className="flex h-full w-12 items-center justify-center text-xl text-foreground"
        aria-label="增加"
      >
        +
      </button>
    </div>
  )
}
