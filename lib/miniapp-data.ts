// 钢厂专区 · 微信小程序原型数据
// 角色融合为三类权限：采购（发布/审核/择标/确认）、供货（报名/出价/报价/接单/发货）、财务（缴费/付款/收款/开票）
// 数据按与当前企业的关系区分：mine 我发布的、joined 我参与的、open 公开可参与的

export type Perm = "purchase" | "supply" | "finance"
export type Relation = "mine" | "joined" | "open"
export type BizMode = "bid" | "fixed" | "agreement"

export const ME = "演示集团"

/* ---------------- 竞价回收 ---------------- */
export type BidStage = "审核中" | "报名中" | "竞价中" | "待定标" | "已成交" | "已流标"

export interface MBid {
  id: string
  title: string
  mill: string
  category: string
  region: string
  qty: number
  basePrice: number
  step: number
  deposit: number
  signupEnd: string
  bidStart: string
  bidEnd: string
  stage: BidStage
  relation: Relation
  signups: { name: string; status: "待审" | "通过" | "驳回" }[]
  quotes: { name: string; price: number }[]
  winner?: string
  my?: {
    signup: "未报名" | "待审" | "通过"
    deposit: "未缴" | "已缴" | "已退"
    price?: number
    result?: "中标" | "未中标"
  }
}

export const bids: MBid[] = [
  {
    id: "JJ20260907-003",
    title: "重型废钢竞价回收",
    mill: ME,
    category: "重废",
    region: "江苏·苏州",
    qty: 500,
    basePrice: 2650,
    step: 10,
    deposit: 50000,
    signupEnd: "09-07 17:00",
    bidStart: "09-08 09:00",
    bidEnd: "09-08 18:00",
    stage: "竞价中",
    relation: "mine",
    signups: [
      { name: "华东再生资源", status: "通过" },
      { name: "城南再生资源回收站", status: "通过" },
      { name: "环宇物资回收站", status: "通过" },
      { name: "盛通金属有限公司", status: "通过" },
    ],
    quotes: [
      { name: "华东再生资源", price: 2560 },
      { name: "城南再生资源回收站", price: 2580 },
      { name: "环宇物资回收站", price: 2600 },
      { name: "盛通金属有限公司", price: 2630 },
    ],
  },
  {
    id: "JJ20260908-006",
    title: "废旧模具钢竞价回收",
    mill: ME,
    category: "重废",
    region: "江苏·苏州",
    qty: 260,
    basePrice: 2700,
    step: 10,
    deposit: 26000,
    signupEnd: "09-11 17:00",
    bidStart: "09-12 09:00",
    bidEnd: "09-12 18:00",
    stage: "报名中",
    relation: "mine",
    signups: [
      { name: "利民废旧金属", status: "待审" },
      { name: "鑫源钢铁物资", status: "待审" },
      { name: "宏达再生资源", status: "通过" },
    ],
    quotes: [],
  },
  {
    id: "JJ20260906-008",
    title: "生铁边角料竞价回收",
    mill: ME,
    category: "生铁",
    region: "浙江·嘉兴",
    qty: 200,
    basePrice: 2900,
    step: 10,
    deposit: 20000,
    signupEnd: "09-06 17:00",
    bidStart: "09-07 14:00",
    bidEnd: "09-07 20:00",
    stage: "待定标",
    relation: "mine",
    signups: [
      { name: "盛通金属有限公司", status: "通过" },
      { name: "华东再生资源", status: "通过" },
      { name: "利民废旧金属", status: "通过" },
    ],
    quotes: [
      { name: "盛通金属有限公司", price: 2810 },
      { name: "华东再生资源", price: 2835 },
      { name: "利民废旧金属", price: 2860 },
    ],
  },
  {
    id: "JJ20260910-012",
    title: "冲花板料竞价回收",
    mill: ME,
    category: "统废",
    region: "上海·宝山",
    qty: 300,
    basePrice: 2380,
    step: 10,
    deposit: 30000,
    signupEnd: "09-14 12:00",
    bidStart: "09-15 09:00",
    bidEnd: "09-15 12:00",
    stage: "审核中",
    relation: "mine",
    signups: [],
    quotes: [],
  },
  {
    id: "JJ20260905-004",
    title: "钢筋头竞价回收",
    mill: "沙钢集团",
    category: "重废",
    region: "江苏·无锡",
    qty: 420,
    basePrice: 2620,
    step: 10,
    deposit: 42000,
    signupEnd: "09-05 12:00",
    bidStart: "09-06 09:00",
    bidEnd: "09-06 18:00",
    stage: "已成交",
    relation: "joined",
    signups: [],
    quotes: [
      { name: "华东再生资源", price: 2560 },
      { name: "环宇物资回收站", price: 2590 },
    ],
    winner: ME,
    my: { signup: "通过", deposit: "已退", price: 2510, result: "中标" },
  },
  {
    id: "JJ20260907-001",
    title: "冲花板料竞价回收",
    mill: "宝武钢铁",
    category: "统废",
    region: "上海·宝山",
    qty: 300,
    basePrice: 2450,
    step: 10,
    deposit: 30000,
    signupEnd: "09-07 12:00",
    bidStart: "09-08 09:00",
    bidEnd: "09-08 12:00",
    stage: "竞价中",
    relation: "joined",
    signups: [],
    quotes: [
      { name: "华东再生资源", price: 2400 },
      { name: "城南再生资源回收站", price: 2420 },
      { name: "利民废旧金属", price: 2440 },
    ],
    my: { signup: "通过", deposit: "已缴", price: 2410 },
  },
  {
    id: "JJ20260909-015",
    title: "汽车压块竞价回收",
    mill: "中天钢铁",
    category: "统废",
    region: "江苏·常州",
    qty: 350,
    basePrice: 3080,
    step: 10,
    deposit: 35000,
    signupEnd: "09-12 12:00",
    bidStart: "09-13 09:00",
    bidEnd: "09-13 18:00",
    stage: "报名中",
    relation: "joined",
    signups: [],
    quotes: [],
    my: { signup: "通过", deposit: "未缴" },
  },
  {
    id: "JJ20260910-018",
    title: "废旧钢结构竞价回收",
    mill: "永钢集团",
    category: "重废",
    region: "江苏·张家港",
    qty: 600,
    basePrice: 2480,
    step: 10,
    deposit: 60000,
    signupEnd: "09-14 17:00",
    bidStart: "09-15 09:00",
    bidEnd: "09-15 18:00",
    stage: "报名中",
    relation: "open",
    signups: [],
    quotes: [],
    my: { signup: "未报名", deposit: "未缴" },
  },
  {
    id: "JJ20260910-021",
    title: "剪切料竞价回收",
    mill: "南钢联合",
    category: "统废",
    region: "江苏·南京",
    qty: 800,
    basePrice: 2720,
    step: 10,
    deposit: 80000,
    signupEnd: "09-15 17:00",
    bidStart: "09-16 09:00",
    bidEnd: "09-16 18:00",
    stage: "报名中",
    relation: "open",
    signups: [],
    quotes: [],
    my: { signup: "未报名", deposit: "未缴" },
  },
]

/* ---------------- 固定价回收 ---------------- */
export type FixedStage = "审核中" | "挂单中" | "已完成" | "已下架"

export interface MFixed {
  id: string
  title: string
  mill: string
  category: string
  region: string
  price: number
  planQty: number
  takenQty: number
  validUntil: string
  stage: FixedStage
  relation: Relation
  quotes: { name: string; qty: number; status: "待确认" | "已确认" | "已拒绝" }[]
  my?: { qty: number; status: "待确认" | "已确认" | "已拒绝" }
}

export const fixeds: MFixed[] = [
  {
    id: "GD20260907-011",
    title: "一口价收重废",
    mill: ME,
    category: "重废",
    region: "江苏·南京",
    price: 2560,
    planQty: 1000,
    takenQty: 320,
    validUntil: "09-15",
    stage: "挂单中",
    relation: "mine",
    quotes: [
      { name: "城南再生资源回收站", qty: 200, status: "已确认" },
      { name: "张建国", qty: 120, status: "已确认" },
      { name: "环宇物资回收站", qty: 150, status: "待确认" },
      { name: "宏达再生资源", qty: 80, status: "待确认" },
    ],
  },
  {
    id: "GD20260908-013",
    title: "一口价收中重废",
    mill: ME,
    category: "重废",
    region: "江苏·南京",
    price: 2530,
    planQty: 700,
    takenQty: 0,
    validUntil: "09-18",
    stage: "审核中",
    relation: "mine",
    quotes: [],
  },
  {
    id: "GD20260906-009",
    title: "一口价收生铁",
    mill: ME,
    category: "生铁",
    region: "安徽·马鞍山",
    price: 2950,
    planQty: 400,
    takenQty: 400,
    validUntil: "09-10",
    stage: "已完成",
    relation: "mine",
    quotes: [{ name: "盛通金属有限公司", qty: 400, status: "已确认" }],
  },
  {
    id: "GD20260907-005",
    title: "一口价收统废",
    mill: "华东特钢集团",
    category: "统废",
    region: "江苏·苏州",
    price: 2410,
    planQty: 600,
    takenQty: 0,
    validUntil: "09-12",
    stage: "挂单中",
    relation: "joined",
    quotes: [],
    my: { qty: 150, status: "待确认" },
  },
  {
    id: "GD20260908-020",
    title: "一口价收轻薄料",
    mill: "中天钢铁",
    category: "统废",
    region: "江苏·常州",
    price: 2300,
    planQty: 450,
    takenQty: 120,
    validUntil: "09-20",
    stage: "挂单中",
    relation: "open",
    quotes: [],
  },
  {
    id: "GD20260909-024",
    title: "一口价收剪切料",
    mill: "沙钢集团",
    category: "统废",
    region: "江苏·张家港",
    price: 2690,
    planQty: 900,
    takenQty: 260,
    validUntil: "09-22",
    stage: "挂单中",
    relation: "open",
    quotes: [],
  },
]

/* ---------------- 协议回收 ---------------- */
export type ConfirmState = "待确认" | "已确认" | "已拒绝"

export interface MAgreement {
  id: string
  title: string
  mill: string
  category: string
  qty: number
  price: string
  deliverBy: string
  sentAt: string
  period: string
  relation: "mine" | "joined"
  suppliers: { name: string; state: ConfirmState }[]
  myState?: ConfirmState
}

export const agreements: MAgreement[] = [
  {
    id: "XYD20260908-021",
    title: "重废统废长协 · 9月第2批",
    mill: ME,
    category: "重废",
    qty: 300,
    price: "¥2,620/吨",
    deliverBy: "09-15",
    sentAt: "09-08 09:20",
    period: "2026-01 ~ 2026-12",
    relation: "mine",
    suppliers: [
      { name: "城南再生资源回收站", state: "待确认" },
      { name: "环宇物资回收站", state: "已确认" },
    ],
  },
  {
    id: "XYD20260907-020",
    title: "生铁固定价长协 · 9月",
    mill: ME,
    category: "生铁",
    qty: 300,
    price: "¥2,900/吨",
    deliverBy: "09-14",
    sentAt: "09-07 11:15",
    period: "2026-03 ~ 2027-02",
    relation: "mine",
    suppliers: [{ name: "盛通金属有限公司", state: "已确认" }],
  },
  {
    id: "XYD20260909-031",
    title: "统废长协 · 9月",
    mill: "宝武钢铁",
    category: "统废",
    qty: 260,
    price: "随行就市 -1.5%",
    deliverBy: "09-20",
    sentAt: "09-09 10:05",
    period: "2026-09 ~ 2027-08",
    relation: "joined",
    suppliers: [],
    myState: "待确认",
  },
  {
    id: "XYD20260901-018",
    title: "重废长协 · 9月第1批",
    mill: "华东特钢集团",
    category: "重废",
    qty: 320,
    price: "¥2,590/吨",
    deliverBy: "09-06",
    sentAt: "09-01 10:05",
    period: "2026-01 ~ 2026-12",
    relation: "joined",
    suppliers: [],
    myState: "已确认",
  },
]

/* ---------------- 订单 ---------------- */
// side: buy 我方为采购方 / sell 我方为供货方
// step: 0 合同签署 1 收发货 2 对账 3 货款 4 完成
export interface MOrder {
  id: string
  side: "buy" | "sell"
  channel: "竞价" | "固定价" | "协议"
  counterpart: string
  category: string
  qty: number
  unitPrice: number
  createdAt: string
  step: number
  delivered: number
}

export const orders: MOrder[] = [
  { id: "DD20260907-013", side: "buy", channel: "竞价", counterpart: "华东再生资源", category: "重废", qty: 500, unitPrice: 2560, createdAt: "09-07", step: 1, delivered: 320 },
  { id: "DD20260906-010", side: "buy", channel: "协议", counterpart: "城南再生资源回收站", category: "统废", qty: 820, unitPrice: 2405, createdAt: "09-06", step: 2, delivered: 820 },
  { id: "DD20260908-016", side: "buy", channel: "固定价", counterpart: "城南再生资源回收站", category: "重废", qty: 200, unitPrice: 2560, createdAt: "09-08", step: 0, delivered: 0 },
  { id: "DD20260905-007", side: "buy", channel: "固定价", counterpart: "盛通金属有限公司", category: "生铁", qty: 400, unitPrice: 2950, createdAt: "09-05", step: 3, delivered: 400 },
  { id: "DD20260906-004", side: "sell", channel: "竞价", counterpart: "沙钢集团", category: "重废", qty: 420, unitPrice: 2510, createdAt: "09-06", step: 1, delivered: 180 },
  { id: "DD20260902-011", side: "sell", channel: "协议", counterpart: "华东特钢集团", category: "重废", qty: 320, unitPrice: 2590, createdAt: "09-02", step: 3, delivered: 320 },
  { id: "DD20260828-002", side: "sell", channel: "固定价", counterpart: "华东特钢集团", category: "生铁", qty: 400, unitPrice: 2950, createdAt: "08-28", step: 4, delivered: 400 },
  { id: "DD20260825-009", side: "buy", channel: "竞价", counterpart: "环宇物资回收站", category: "重废", qty: 420, unitPrice: 2620, createdAt: "08-25", step: 4, delivered: 420 },
]

export const orderSteps = {
  buy: ["签署合同", "确认收货", "发起对账", "支付货款"],
  sell: ["签署合同", "登记发货", "确认对账", "确认收款"],
} as const

export const orderStepTitle = {
  buy: ["合同", "收货", "对账", "付款", "完成"],
  sell: ["合同", "发货", "对账", "收款", "完成"],
} as const

/* ---------------- 合作基地 / 邀约 ---------------- */
export interface MBase {
  id: string
  name: string
  region: string
  category: string
  status: "合作中" | "待审核" | "已邀请"
}

export const bases: MBase[] = [
  { id: "B001", name: "城南再生资源回收基地", region: "江苏·苏州", category: "重废/统废", status: "合作中" },
  { id: "B003", name: "华东再生资源基地", region: "江苏·南京", category: "重废", status: "合作中" },
  { id: "B002", name: "环宇物资回收基地", region: "浙江·嘉兴", category: "统废", status: "待审核" },
  { id: "B004", name: "宁波北仑金属回收基地", region: "浙江·宁波", category: "统废/生铁", status: "已邀请" },
]

export interface MInvite {
  id: string
  mill: string
  region: string
  category: string
  invitedAt: string
  status: "待回复" | "已接受" | "已拒绝"
}

export const invites: MInvite[] = [
  { id: "IV001", mill: "华东特钢集团", region: "江苏·苏州", category: "重废/统废", invitedAt: "09-08", status: "待回复" },
  { id: "IV002", mill: "江南钢铁股份", region: "江苏·南京", category: "生铁/重废", invitedAt: "09-05", status: "待回复" },
  { id: "IV003", mill: "宝武再生资源", region: "上海·宝山", category: "统废", invitedAt: "08-28", status: "已接受" },
]

/* ---------------- 反向开票（自然人） ---------------- */
export const REVERSE_LIMIT = 5_000_000

export interface MReverse {
  id: string
  name: string
  orderId: string
  amount: number
  used: number
  status: "待开票" | "已开票"
}

export const reverses: MReverse[] = [
  { id: "R1", name: "张建国", orderId: "DD20260918-031", amount: 159_000, used: 843_500, status: "待开票" },
  { id: "R2", name: "李秀兰", orderId: "DD20260922-052", amount: 396_000, used: 4_760_000, status: "待开票" },
  { id: "R3", name: "王志强", orderId: "DD20260910-020", amount: 216_450, used: 0, status: "待开票" },
  { id: "R4", name: "陈美华", orderId: "DD20260710-024", amount: 964_000, used: 2_180_000, status: "已开票" },
]

/* ---------------- 发票 ---------------- */
export interface MInvoice {
  id: string
  title: string
  amount: number
  type: "专票" | "普票"
  date: string
  status: "已开具" | "已认证"
}

export const invoices: MInvoice[] = [
  { id: "FP20260907-013", title: "华东再生资源", amount: 1_280_000, type: "专票", date: "09-08", status: "已开具" },
  { id: "FP20260906-010", title: "城南再生资源回收站", amount: 1_972_100, type: "专票", date: "09-07", status: "已开具" },
  { id: "FP20260905-007", title: "盛通金属有限公司", amount: 1_180_000, type: "专票", date: "09-06", status: "已认证" },
]

export const categories = ["重废", "统废", "生铁", "中废", "剪切料", "不锈钢"]

export const supplierPool = ["城南再生资源回收站", "环宇物资回收站", "盛通金属有限公司", "利民废旧金属", "宏达再生资源"]

export function yuan(n: number) {
  return `¥${n.toLocaleString("en-US")}`
}

export function wan(n: number) {
  return n >= 10000 ? `${(n / 10000).toLocaleString("en-US", { maximumFractionDigits: 2 })}万` : `${n}`
}
