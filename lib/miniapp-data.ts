// 钢厂专区 · 微信小程序原型数据
// 小程序只承载「确认类」与「报名」操作；发布、报价、定标、发起合同、发货、发起对账、支付缴纳、开票均在 PC 端完成
// 权限：purchase 采购（我发布的需求、采购单）/ supply 供货（参与的需求、供货单）/ finance 财务（收款、开票）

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
  publishedAt: string
  signupEnd: string
  bidStart: string
  bidEnd: string
  deliverBy: string
  settle: string
  stage: BidStage
  relation: Relation
  signups: string[]
  quotes: { name: string; price: number }[]
  winner?: string
  my?: { signedAt: string; price?: number; result?: "中标" | "未中标" }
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
    publishedAt: "09-05 10:00",
    signupEnd: "09-07 17:00",
    bidStart: "09-08 09:00",
    bidEnd: "09-08 18:00",
    deliverBy: "09-30",
    settle: "货到对账后 7 日内付款",
    stage: "竞价中",
    relation: "mine",
    signups: ["华东再生资源", "城南再生资源回收站", "环宇物资回收站", "盛通金属有限公司"],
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
    publishedAt: "09-08 14:20",
    signupEnd: "09-11 17:00",
    bidStart: "09-12 09:00",
    bidEnd: "09-12 18:00",
    deliverBy: "10-10",
    settle: "货到对账后 7 日内付款",
    stage: "报名中",
    relation: "mine",
    signups: ["利民废旧金属", "鑫源钢铁物资", "宏达再生资源"],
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
    publishedAt: "09-04 09:30",
    signupEnd: "09-06 17:00",
    bidStart: "09-07 14:00",
    bidEnd: "09-07 20:00",
    deliverBy: "09-25",
    settle: "货到对账后 7 日内付款",
    stage: "待定标",
    relation: "mine",
    signups: ["盛通金属有限公司", "华东再生资源", "利民废旧金属"],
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
    publishedAt: "09-10 16:00",
    signupEnd: "09-14 12:00",
    bidStart: "09-15 09:00",
    bidEnd: "09-15 12:00",
    deliverBy: "10-15",
    settle: "货到对账后 7 日内付款",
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
    publishedAt: "09-02 10:00",
    signupEnd: "09-05 12:00",
    bidStart: "09-06 09:00",
    bidEnd: "09-06 18:00",
    deliverBy: "09-28",
    settle: "货到对账后 5 日内付款",
    stage: "已成交",
    relation: "joined",
    signups: [],
    quotes: [
      { name: "华东再生资源", price: 2560 },
      { name: "环宇物资回收站", price: 2590 },
    ],
    winner: ME,
    my: { signedAt: "09-03 11:20", price: 2510, result: "中标" },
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
    publishedAt: "09-04 15:00",
    signupEnd: "09-07 12:00",
    bidStart: "09-08 09:00",
    bidEnd: "09-08 12:00",
    deliverBy: "09-30",
    settle: "货到对账后 7 日内付款",
    stage: "竞价中",
    relation: "joined",
    signups: [],
    quotes: [
      { name: "华东再生资源", price: 2400 },
      { name: "城南再生资源回收站", price: 2420 },
      { name: "利民废旧金属", price: 2440 },
    ],
    my: { signedAt: "09-05 09:40", price: 2410 },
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
    publishedAt: "09-09 09:00",
    signupEnd: "09-12 12:00",
    bidStart: "09-13 09:00",
    bidEnd: "09-13 18:00",
    deliverBy: "10-08",
    settle: "货到对账后 7 日内付款",
    stage: "报名中",
    relation: "joined",
    signups: [],
    quotes: [],
    my: { signedAt: "09-09 15:12" },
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
    publishedAt: "09-10 10:30",
    signupEnd: "09-14 17:00",
    bidStart: "09-15 09:00",
    bidEnd: "09-15 18:00",
    deliverBy: "10-20",
    settle: "货到对账后 10 日内付款",
    stage: "报名中",
    relation: "open",
    signups: [],
    quotes: [],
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
    publishedAt: "09-10 14:00",
    signupEnd: "09-15 17:00",
    bidStart: "09-16 09:00",
    bidEnd: "09-16 18:00",
    deliverBy: "10-25",
    settle: "货到对账后 7 日内付款",
    stage: "报名中",
    relation: "open",
    signups: [],
    quotes: [],
  },
]

/* ---------------- 固定价回收 ---------------- */
export type FixedStage = "审核中" | "挂单中" | "已完成" | "已下架"
export type ConfirmState = "待确认" | "已确认" | "已拒绝"

export interface MFixed {
  id: string
  title: string
  mill: string
  category: string
  region: string
  price: number
  planQty: number
  takenQty: number
  minQty: number
  publishedAt: string
  validUntil: string
  deliverBy: string
  settle: string
  stage: FixedStage
  relation: Relation
  quotes: { name: string; qty: number; at: string; status: ConfirmState }[]
  my?: { qty: number; at: string; status: ConfirmState }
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
    minQty: 50,
    publishedAt: "09-07 09:00",
    validUntil: "09-15",
    deliverBy: "09-30",
    settle: "货到对账后 7 日内付款",
    stage: "挂单中",
    relation: "mine",
    quotes: [
      { name: "城南再生资源回收站", qty: 200, at: "09-07 10:12", status: "已确认" },
      { name: "张建国", qty: 120, at: "09-07 14:30", status: "已确认" },
      { name: "环宇物资回收站", qty: 150, at: "09-08 09:05", status: "待确认" },
      { name: "宏达再生资源", qty: 80, at: "09-08 11:40", status: "待确认" },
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
    minQty: 50,
    publishedAt: "09-08 16:00",
    validUntil: "09-18",
    deliverBy: "10-05",
    settle: "货到对账后 7 日内付款",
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
    minQty: 100,
    publishedAt: "09-03 09:00",
    validUntil: "09-10",
    deliverBy: "09-20",
    settle: "货到对账后 7 日内付款",
    stage: "已完成",
    relation: "mine",
    quotes: [{ name: "盛通金属有限公司", qty: 400, at: "09-03 10:20", status: "已确认" }],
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
    minQty: 50,
    publishedAt: "09-06 10:00",
    validUntil: "09-12",
    deliverBy: "09-28",
    settle: "货到对账后 5 日内付款",
    stage: "挂单中",
    relation: "joined",
    quotes: [],
    my: { qty: 150, at: "09-07 15:20", status: "待确认" },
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
    minQty: 30,
    publishedAt: "09-08 08:30",
    validUntil: "09-20",
    deliverBy: "10-10",
    settle: "货到对账后 7 日内付款",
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
    minQty: 50,
    publishedAt: "09-09 09:00",
    validUntil: "09-22",
    deliverBy: "10-15",
    settle: "货到对账后 7 日内付款",
    stage: "挂单中",
    relation: "open",
    quotes: [],
  },
]

/* ---------------- 协议回收 ---------------- */
export interface MAgreement {
  id: string
  title: string
  mill: string
  contractNo: string
  category: string
  qty: number
  price: string
  unitPrice: number
  deliverBy: string
  sentAt: string
  period: string
  settle: string
  relation: "mine" | "joined"
  suppliers: { name: string; qty: number; state: ConfirmState }[]
  myState?: ConfirmState
}

export const agreements: MAgreement[] = [
  {
    id: "XYD20260908-021",
    title: "重废统废长协 · 9月第2批",
    mill: ME,
    contractNo: "XY-2026-0012",
    category: "重废",
    qty: 300,
    price: "¥2,620/吨",
    unitPrice: 2620,
    deliverBy: "09-15",
    sentAt: "09-08 09:20",
    period: "2026-01 ~ 2026-12",
    settle: "按月对账结算",
    relation: "mine",
    suppliers: [
      { name: "城南再生资源回收站", qty: 180, state: "待确认" },
      { name: "环宇物资回收站", qty: 120, state: "已确认" },
    ],
  },
  {
    id: "XYD20260907-020",
    title: "生铁固定价长协 · 9月",
    mill: ME,
    contractNo: "XY-2026-0009",
    category: "生铁",
    qty: 300,
    price: "¥2,900/吨",
    unitPrice: 2900,
    deliverBy: "09-14",
    sentAt: "09-07 11:15",
    period: "2026-03 ~ 2027-02",
    settle: "按月对账结算",
    relation: "mine",
    suppliers: [{ name: "盛通金属有限公司", qty: 300, state: "已确认" }],
  },
  {
    id: "XYD20260909-031",
    title: "统废长协 · 9月",
    mill: "宝武钢铁",
    contractNo: "XY-BW-2026-0031",
    category: "统废",
    qty: 260,
    price: "随行就市 -1.5%",
    unitPrice: 2380,
    deliverBy: "09-20",
    sentAt: "09-09 10:05",
    period: "2026-09 ~ 2027-08",
    settle: "按月对账结算",
    relation: "joined",
    suppliers: [],
    myState: "待确认",
  },
  {
    id: "XYD20260901-018",
    title: "重废长协 · 9月第1批",
    mill: "华东特钢集团",
    contractNo: "XY-HD-2026-0018",
    category: "重废",
    qty: 320,
    price: "¥2,590/吨",
    unitPrice: 2590,
    deliverBy: "09-06",
    sentAt: "09-01 10:05",
    period: "2026-01 ~ 2026-12",
    settle: "按月对账结算",
    relation: "joined",
    suppliers: [],
    myState: "已确认",
  },
]

/* ---------------- 订单 ---------------- */
// side: buy 我方为采购方（钢厂）/ sell 我方为供货方
export interface MDelivery {
  id: string
  plate: string
  date: string
  qty: number
  received?: number
  state: "在途" | "已收货"
}

export interface MOrder {
  id: string
  side: "buy" | "sell"
  channel: "竞价" | "固定价" | "协议"
  sourceId: string
  sourceTitle: string
  counterpart: string
  category: string
  qty: number
  unitPrice: number
  createdAt: string
  settle: string
  contract?: { no: string; sentAt: string; state: "待确认" | "已确认"; signedAt?: string }
  deliveries: MDelivery[]
  recon?: { no: string; sentAt: string; netQty: number; deduct: number; amount: number; state: "待确认" | "已确认"; confirmedAt?: string }
  payment?: { no: string; amount: number; paidAt: string; account: string; state: "待确认" | "已收款"; confirmedAt?: string }
  invoice?: { type: "专票" | "普票"; title: string; taxNo: string; email: string; appliedAt: string; state: "已申请" | "已开具" }
}

export const orders: MOrder[] = [
  {
    id: "DD20260907-013",
    side: "buy",
    channel: "竞价",
    sourceId: "JJ20260907-003",
    sourceTitle: "重型废钢竞价回收",
    counterpart: "华东再生资源",
    category: "重废",
    qty: 500,
    unitPrice: 2560,
    createdAt: "09-08",
    settle: "货到对账后 7 日内付款",
    contract: { no: "HT20260908-013", sentAt: "09-08 19:00", state: "已确认", signedAt: "09-08 20:15" },
    deliveries: [
      { id: "FH01", plate: "苏E·8K261", date: "09-09 08:30", qty: 120, received: 119.6, state: "已收货" },
      { id: "FH02", plate: "苏E·3M705", date: "09-09 13:10", qty: 100, received: 99.8, state: "已收货" },
      { id: "FH03", plate: "苏E·8K261", date: "09-10 09:05", qty: 100, received: 100, state: "已收货" },
      { id: "FH04", plate: "苏E·6Q138", date: "09-10 14:40", qty: 80, state: "在途" },
      { id: "FH05", plate: "苏E·3M705", date: "09-10 15:20", qty: 60, state: "在途" },
    ],
  },
  {
    id: "DD20260908-016",
    side: "buy",
    channel: "固定价",
    sourceId: "GD20260907-011",
    sourceTitle: "一口价收重废",
    counterpart: "城南再生资源回收站",
    category: "重废",
    qty: 200,
    unitPrice: 2560,
    createdAt: "09-08",
    settle: "货到对账后 7 日内付款",
    contract: { no: "HT20260908-016", sentAt: "09-08 16:30", state: "待确认" },
    deliveries: [],
  },
  {
    id: "DD20260906-010",
    side: "buy",
    channel: "协议",
    sourceId: "XYD20260907-020",
    sourceTitle: "生铁固定价长协 · 9月",
    counterpart: "盛通金属有限公司",
    category: "生铁",
    qty: 300,
    unitPrice: 2900,
    createdAt: "09-07",
    settle: "按月对账结算",
    contract: { no: "HT20260907-010", sentAt: "09-07 12:00", state: "已确认", signedAt: "09-07 14:20" },
    deliveries: [
      { id: "FH01", plate: "皖E·2H330", date: "09-08 09:00", qty: 150, received: 149.2, state: "已收货" },
      { id: "FH02", plate: "皖E·5T912", date: "09-09 10:20", qty: 150, received: 150, state: "已收货" },
    ],
    recon: { no: "DZ20260910-010", sentAt: "09-10 10:00", netQty: 299.2, deduct: 0.8, amount: 867_680, state: "待确认" },
  },
  {
    id: "DD20260905-007",
    side: "buy",
    channel: "固定价",
    sourceId: "GD20260906-009",
    sourceTitle: "一口价收生铁",
    counterpart: "盛通金属有限公司",
    category: "生铁",
    qty: 400,
    unitPrice: 2950,
    createdAt: "09-03",
    settle: "货到对账后 7 日内付款",
    contract: { no: "HT20260903-007", sentAt: "09-03 11:00", state: "已确认", signedAt: "09-03 15:40" },
    deliveries: [
      { id: "FH01", plate: "皖E·2H330", date: "09-04 08:20", qty: 200, received: 199.5, state: "已收货" },
      { id: "FH02", plate: "皖E·5T912", date: "09-05 09:10", qty: 200, received: 200, state: "已收货" },
    ],
    recon: { no: "DZ20260906-007", sentAt: "09-06 10:00", netQty: 399.5, deduct: 0.5, amount: 1_178_525, state: "已确认", confirmedAt: "09-06 16:00" },
    payment: { no: "FK20260908-007", amount: 1_178_525, paidAt: "09-08 10:30", account: "工商银行 **** 6021", state: "已收款", confirmedAt: "09-08 14:10" },
  },
  {
    id: "DD20260906-004",
    side: "sell",
    channel: "竞价",
    sourceId: "JJ20260905-004",
    sourceTitle: "钢筋头竞价回收",
    counterpart: "沙钢集团",
    category: "重废",
    qty: 420,
    unitPrice: 2510,
    createdAt: "09-06",
    settle: "货到对账后 5 日内付款",
    contract: { no: "HT-SG-20260906-004", sentAt: "09-06 19:30", state: "待确认" },
    deliveries: [],
  },
  {
    id: "DD20260903-015",
    side: "sell",
    channel: "协议",
    sourceId: "XYD20260901-018",
    sourceTitle: "重废长协 · 9月第1批",
    counterpart: "华东特钢集团",
    category: "重废",
    qty: 320,
    unitPrice: 2590,
    createdAt: "09-02",
    settle: "按月对账结算",
    contract: { no: "HT-HD-20260902-015", sentAt: "09-02 09:00", state: "已确认", signedAt: "09-02 10:30" },
    deliveries: [
      { id: "FH01", plate: "苏B·7D520", date: "09-03 08:00", qty: 160, received: 159.4, state: "已收货" },
      { id: "FH02", plate: "苏B·1R886", date: "09-04 08:30", qty: 160, received: 159.8, state: "已收货" },
    ],
    recon: { no: "DZ-HD-20260906-015", sentAt: "09-06 15:00", netQty: 319.2, deduct: 0.8, amount: 826_728, state: "待确认" },
  },
  {
    id: "DD20260902-011",
    side: "sell",
    channel: "固定价",
    sourceId: "GD20260901-006",
    sourceTitle: "一口价收生铁",
    counterpart: "华东特钢集团",
    category: "生铁",
    qty: 400,
    unitPrice: 2950,
    createdAt: "09-01",
    settle: "货到对账后 5 日内付款",
    contract: { no: "HT-HD-20260901-011", sentAt: "09-01 10:00", state: "已确认", signedAt: "09-01 11:20" },
    deliveries: [
      { id: "FH01", plate: "苏B·7D520", date: "09-02 08:00", qty: 200, received: 200, state: "已收货" },
      { id: "FH02", plate: "苏B·1R886", date: "09-03 08:30", qty: 200, received: 199.6, state: "已收货" },
    ],
    recon: { no: "DZ-HD-20260904-011", sentAt: "09-04 10:00", netQty: 399.6, deduct: 0.4, amount: 1_178_820, state: "已确认", confirmedAt: "09-04 15:30" },
    payment: { no: "FK-HD-20260908-011", amount: 1_178_820, paidAt: "09-08 09:40", account: "建设银行 **** 3318", state: "待确认" },
  },
  {
    id: "DD20260904-020",
    side: "sell",
    channel: "固定价",
    sourceId: "GD20260903-002",
    sourceTitle: "一口价收统废",
    counterpart: "宝武钢铁",
    category: "统废",
    qty: 150,
    unitPrice: 2400,
    createdAt: "09-04",
    settle: "货到对账后 7 日内付款",
    contract: { no: "HT-BW-20260904-020", sentAt: "09-04 10:00", state: "已确认", signedAt: "09-04 11:00" },
    deliveries: [{ id: "FH01", plate: "沪A·9C211", date: "09-10 07:50", qty: 75, state: "在途" }],
  },
  {
    id: "DD20260828-002",
    side: "sell",
    channel: "竞价",
    sourceId: "JJ20260825-001",
    sourceTitle: "重废竞价回收",
    counterpart: "中天钢铁",
    category: "重废",
    qty: 300,
    unitPrice: 2480,
    createdAt: "08-28",
    settle: "货到对账后 7 日内付款",
    contract: { no: "HT-ZT-20260828-002", sentAt: "08-28 18:00", state: "已确认", signedAt: "08-28 19:10" },
    deliveries: [
      { id: "FH01", plate: "苏D·5A603", date: "08-29 08:00", qty: 150, received: 150, state: "已收货" },
      { id: "FH02", plate: "苏D·2B417", date: "08-30 08:00", qty: 150, received: 149.5, state: "已收货" },
    ],
    recon: { no: "DZ-ZT-20260831-002", sentAt: "08-31 10:00", netQty: 299.5, deduct: 0.5, amount: 742_760, state: "已确认", confirmedAt: "08-31 14:00" },
    payment: { no: "FK-ZT-20260903-002", amount: 742_760, paidAt: "09-03 10:00", account: "工商银行 **** 6021", state: "已收款", confirmedAt: "09-03 11:20" },
    invoice: { type: "专票", title: "中天钢铁集团有限公司", taxNo: "91320400MA1N2K3X8P", email: "finance@zenith.com", appliedAt: "09-03 15:00", state: "已开具" },
  },
  {
    id: "DD20260825-009",
    side: "buy",
    channel: "竞价",
    sourceId: "JJ20260822-002",
    sourceTitle: "重废竞价回收",
    counterpart: "环宇物资回收站",
    category: "重废",
    qty: 420,
    unitPrice: 2620,
    createdAt: "08-25",
    settle: "货到对账后 7 日内付款",
    contract: { no: "HT20260825-009", sentAt: "08-25 18:00", state: "已确认", signedAt: "08-25 20:00" },
    deliveries: [
      { id: "FH01", plate: "浙F·3G118", date: "08-26 08:00", qty: 210, received: 210, state: "已收货" },
      { id: "FH02", plate: "浙F·8H902", date: "08-27 08:00", qty: 210, received: 209.6, state: "已收货" },
    ],
    recon: { no: "DZ20260828-009", sentAt: "08-28 10:00", netQty: 419.6, deduct: 0.4, amount: 1_099_352, state: "已确认", confirmedAt: "08-28 15:00" },
    payment: { no: "FK20260830-009", amount: 1_099_352, paidAt: "08-30 10:00", account: "工商银行 **** 6021", state: "已收款", confirmedAt: "08-30 11:00" },
    invoice: { type: "专票", title: "演示集团有限公司", taxNo: "91320500MA1X7Y8Z9Q", email: "finance@demo.com", appliedAt: "08-30 14:00", state: "已开具" },
  },
]

export const orderStages = ["合同", "收发货", "对账", "结算", "开票"] as const

export const MY_TAX = { title: "演示集团有限公司", taxNo: "91320500MA1X7Y8Z9Q", email: "finance@demo.com" }

/* ---------------- 合作基地 ---------------- */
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

/* ---------------- 账号 ---------------- */
export interface MAccount {
  id: string
  name: string
  kind: "企业" | "自然人"
  user: string
  phone: string
  reverseQuota?: { year: number; total: number; used: number }
}

export const accounts: MAccount[] = [
  { id: "corp", name: ME, kind: "企业", user: "李明", phone: "138****6021" },
  {
    id: "person",
    name: "张建国",
    kind: "自然人",
    user: "张建国",
    phone: "139****3318",
    reverseQuota: { year: 2026, total: 5_000_000, used: 3_268_400 },
  },
]

/* ---------------- 收货地址 ---------------- */
export interface MAddress {
  id: string
  name: string
  phone: string
  region: string
  detail: string
  isDefault: boolean
}

export const addresses: MAddress[] = [
  { id: "A1", name: "李明", phone: "138****6021", region: "江苏省 苏州市 工业园区", detail: "星湖街 328 号 3 号仓库", isDefault: true },
  { id: "A2", name: "王海", phone: "137****2215", region: "江苏省 南京市 江宁区", detail: "秣陵街道 将军大道 66 号", isDefault: false },
]

/* ---------------- 我的网点 ---------------- */
export interface MSite {
  id: string
  name: string
  region: string
  detail: string
  contact: string
  phone: string
  categories: string[]
  status: "营业中" | "已停用"
}

export const SITE_CATEGORIES = ["重废", "统废", "生铁", "轻薄料", "剪切料"]

export const sites: MSite[] = [
  { id: "S1", name: "城东回收点", region: "江苏省 苏州市 吴中区", detail: "郭巷街道 尹山湖路 18 号", contact: "李明", phone: "138****6021", categories: ["重废", "统废"], status: "营业中" },
  { id: "S2", name: "南郊分拣站", region: "江苏省 南京市 江宁区", detail: "禄口街道 空港路 102 号", contact: "王海", phone: "137****2215", categories: ["重废", "剪切料"], status: "营业中" },
  { id: "S3", name: "嘉兴临时堆场", region: "浙江省 嘉兴市 南湖区", detail: "七星街道 物流园 B 区", contact: "周强", phone: "135****7720", categories: ["生铁"], status: "已停用" },
]

/* ---------------- 物资图片 ---------------- */
const CATEGORY_PHOTOS: Record<string, string[]> = {
  重废: ["/images/scrap-heavy.png", "/images/recycle-1.png", "/images/recycle-2.png"],
  统废: ["/images/recycle-2.png", "/images/scrap-wire.png", "/images/recycle-3.png"],
  生铁: ["/images/scrap-slag.png", "/images/scrap-heavy.png"],
  轻薄料: ["/images/scrap-wire.png", "/images/scrap-shear.png", "/images/recycle-3.png"],
  剪切料: ["/images/scrap-shear.png", "/images/scrap-heavy.png"],
  不锈钢: ["/images/scrap-stainless.png", "/images/recycle-1.png"],
}

export function photosOf(category: string) {
  return CATEGORY_PHOTOS[category] ?? CATEGORY_PHOTOS["重废"]
}

/* ---------------- 首页 ---------------- */
export const banners = [
  { id: "bn1", image: "/images/zone-banner-1.png", title: "钢厂专区 · 废钢直供" },
  { id: "bn2", image: "/images/zone-banner-2.png", title: "竞价回收 · 公开透明" },
  { id: "bn3", image: "/images/zone-banner-3.png", title: "就近交付 · 降本增效" },
]

export const CITIES = ["苏州", "南京", "常州", "无锡", "上海"]

// 演示用：当前城市到各地区的距离（km）
const DISTANCE: Record<string, Record<string, number>> = {
  苏州: { 苏州: 12, 无锡: 46, 常州: 88, 张家港: 64, 南京: 205, 上海: 92, 宝山: 98, 嘉兴: 86, 马鞍山: 248, 宁波: 220 },
  南京: { 南京: 15, 马鞍山: 52, 常州: 128, 无锡: 172, 苏州: 205, 张家港: 186, 上海: 298, 宝山: 290, 嘉兴: 285, 宁波: 380 },
  常州: { 常州: 10, 无锡: 45, 张家港: 70, 苏州: 88, 南京: 128, 马鞍山: 165, 上海: 178, 宝山: 172, 嘉兴: 160, 宁波: 300 },
  无锡: { 无锡: 11, 苏州: 46, 常州: 45, 张家港: 52, 南京: 172, 上海: 135, 宝山: 130, 嘉兴: 120, 马鞍山: 210, 宁波: 260 },
  上海: { 上海: 14, 宝山: 18, 嘉兴: 98, 苏州: 92, 无锡: 135, 张家港: 140, 常州: 178, 宁波: 210, 南京: 298, 马鞍山: 330 },
}

export function distanceKm(from: string, region: string) {
  const table = DISTANCE[from] ?? DISTANCE["苏州"]
  const key = Object.keys(table).find((k) => region.includes(k))
  return key ? table[key] : 300
}

export interface MNearbySite {
  id: string
  name: string
  region: string
  detail: string
  categories: string[]
  image: string
  rating: number
  deals: number
}

export const nearbySites: MNearbySite[] = [
  { id: "NS1", name: "城南再生资源回收站", region: "江苏·苏州", detail: "吴中区 越溪街道 吴中大道 1288 号", categories: ["重废", "统废"], image: "/images/recycle-1.png", rating: 4.9, deals: 326 },
  { id: "NS2", name: "环宇物资回收站", region: "江苏·无锡", detail: "惠山区 堰桥街道 物流园 C 区", categories: ["统废", "轻薄料"], image: "/images/recycle-2.png", rating: 4.8, deals: 214 },
  { id: "NS3", name: "盛通金属回收中心", region: "江苏·常州", detail: "武进区 湖塘镇 长虹路 56 号", categories: ["生铁", "剪切料"], image: "/images/recycle-3.png", rating: 4.7, deals: 178 },
  { id: "NS4", name: "华东再生资源基地", region: "江苏·南京", detail: "江宁区 禄口街道 空港路 200 号", categories: ["重废"], image: "/images/mill-1.png", rating: 4.9, deals: 402 },
  { id: "NS5", name: "宝山废钢加工配送站", region: "上海·宝山", detail: "宝山区 罗店镇 美丹路 88 号", categories: ["重废", "剪切料"], image: "/images/mill-2.png", rating: 4.6, deals: 156 },
]

/* ---------------- 行情 ---------------- */
export type MarketSource = "mysteel" | "scrap"

export interface MQuote {
  id: string
  name: string
  spec: string
  city: string
  company?: string
  price: number
  change: number
  date: string
}

export const marketSources: { key: MarketSource; label: string }[] = [
  { key: "mysteel", label: "我的钢铁网" },
  { key: "scrap", label: "废钢网" },
]

export const marketQuotes: Record<MarketSource, MQuote[]> = {
  mysteel: [
    { id: "m1", name: "中废", spec: "厚≥4mm", city: "七台河市", price: 1770, change: 10, date: "2026-12-16" },
    { id: "m2", name: "重废", spec: "厚≥6mm", city: "七台河市", price: 1830, change: 0, date: "2026-12-16" },
    { id: "m3", name: "重废", spec: "厚≥8mm", city: "七台河市", price: 1940, change: 20, date: "2026-12-16" },
    { id: "m4", name: "中废", spec: "厚≥4mm", city: "三明市", price: 1810, change: -10, date: "2026-12-16" },
    { id: "m5", name: "重废", spec: "厚≥6mm", city: "三明市", price: 1950, change: 0, date: "2026-12-16" },
    { id: "m6", name: "中废", spec: "厚≥4mm", city: "三门峡市", price: 1820, change: 10, date: "2026-12-16" },
    { id: "m7", name: "重废", spec: "厚≥6mm", city: "苏州市", price: 2560, change: 20, date: "2026-12-16" },
    { id: "m8", name: "重废", spec: "厚≥8mm", city: "苏州市", price: 2620, change: 20, date: "2026-12-16" },
    { id: "m9", name: "中废", spec: "厚≥4mm", city: "南京市", price: 2410, change: -20, date: "2026-12-16" },
  ],
  scrap: [
    { id: "s1", name: "重废", spec: "厚≥6mm", city: "张家港市", company: "沙钢集团", price: 2650, change: 30, date: "2026-12-16" },
    { id: "s2", name: "重废", spec: "厚≥8mm", city: "常州市", company: "中天钢铁", price: 2600, change: 0, date: "2026-12-16" },
    { id: "s3", name: "中废", spec: "厚≥4mm", city: "无锡市", company: "兴澄特钢", price: 2480, change: -20, date: "2026-12-16" },
    { id: "s4", name: "统废", spec: "厚≥3mm", city: "南京市", company: "南钢股份", price: 2380, change: 10, date: "2026-12-16" },
    { id: "s5", name: "重废", spec: "厚≥6mm", city: "上海市", company: "宝武钢铁", price: 2690, change: 20, date: "2026-12-16" },
    { id: "s6", name: "中废", spec: "厚≥4mm", city: "马鞍山市", company: "马钢股份", price: 2450, change: 0, date: "2026-12-16" },
    { id: "s7", name: "统废", spec: "厚≥3mm", city: "苏州市", company: "永钢集团", price: 2360, change: -10, date: "2026-12-16" },
  ],
}

export function yuan(n: number) {
  return `¥${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`
}

export function ton(n: number) {
  return n.toLocaleString("en-US", { maximumFractionDigits: 1 })
}
