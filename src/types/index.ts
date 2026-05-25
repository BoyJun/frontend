// ==================== 基础类型定义 ====================

/** 用户角色 */
export type UserRole = 'Admin' | 'Staff'

/** 库存变动类型 */
export type StockRecordType = 'StockIn' | 'ServiceConsume' | 'Sale' | 'Adjust'

/** 预约状态 */
export type AppointmentStatus = 'Pending' | 'Arrived' | 'Cancelled'

/** 支付方式 */
export type PaymentMethod = 'Cash' | 'WeChat' | 'Alipay' | 'BankCard' | 'MemberBalance'

/** 支付状态 */
export type PayStatus = 'Unpaid' | 'Paid' | 'Refunded'

/** 订单状态 */
export type OrderStatus = 'Completed' | 'Refunded'

/** 订单项类型 */
export type ItemType = 'Service' | 'Product'

// ==================== API 响应类型 ====================

/** 统一 API 响应 */
export interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

/** 分页结果 */
export interface PagedResult<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

// ==================== 认证相关 ====================

/** 用户信息 */
export interface UserInfo {
  id: number
  username: string
  realName: string
  phone: string
  role: UserRole
  isActive: boolean
  createTime: string
}

/** 登录请求 */
export interface LoginRequest {
  username: string
  password: string
}

/** 登录响应 */
export interface LoginResponse {
  token: string
  user: UserInfo
}

// ==================== 客户相关 ====================

/** 客户信息 */
export interface CustomerInfo {
  id: number
  name: string
  phone: string
  gender: string
  birthday: string | null
  balance: number
  totalRecharge: number
  totalSpent: number
  remark: string
  createTime: string
}

/** 客户创建/更新请求 */
export interface CustomerRequest {
  name: string
  phone: string
  gender: string
  birthday: string | null
  remark: string
}

/** 充值请求 */
export interface RechargeRequest {
  amount: number
  paymentMethod: PaymentMethod
  remark: string
}

// ==================== 服务相关 ====================

/** 服务分类 */
export interface ServiceCategoryInfo {
  id: number
  name: string
  sort: number
  isActive: boolean
}

/** 服务项目 */
export interface ServiceInfo {
  id: number
  name: string
  categoryId: number
  categoryName: string
  price: number
  duration: number
  description: string
  isActive: boolean
}

// ==================== 产品相关 ====================

/** 产品分类 */
export interface ProductCategoryInfo {
  id: number
  name: string
  sort: number
  isActive: boolean
}

/** 产品信息 */
export interface ProductInfo {
  id: number
  name: string
  categoryId: number
  categoryName: string
  costPrice: number
  sellPrice: number
  stock: number
  stockAlert: number
  unit: string
  isActive: boolean
}

// ==================== 库存相关 ====================

/** 库存变动记录 */
export interface StockRecordInfo {
  id: number
  productId: number
  productName: string
  type: StockRecordType
  quantity: number
  price: number
  beforeStock: number
  afterStock: number
  relatedOrderId: number | null
  createTime: string
  createUserName: string
  remark: string
}

/** 入库请求 */
export interface StockInRequest {
  productId: number
  quantity: number
  price: number
  remark: string
}

// ==================== 订单相关 ====================

/** 订单信息 */
export interface OrderInfo {
  id: number
  orderNo: string
  customerId: number
  customerName: string
  totalAmount: number
  discountAmount: number
  paidAmount: number
  payStatus: PayStatus
  status: OrderStatus
  remark: string
  createTime: string
  createUserName: string
  items: OrderItemInfo[]
  payments: OrderPaymentInfo[]
}

/** 订单项 */
export interface OrderItemInfo {
  id: number
  orderId: number
  itemType: ItemType
  itemId: number
  itemName: string
  quantity: number
  unitPrice: number
  discount: number
  subTotal: number
}

/** 支付记录 */
export interface OrderPaymentInfo {
  id: number
  orderId: number
  paymentMethod: PaymentMethod
  amount: number
  createTime: string
}

/** 创建订单请求 */
export interface CreateOrderRequest {
  customerId: number
  items: OrderItemRequest[]
  payments: PaymentRequest[]
  discountAmount: number
  remark: string
}

/** 订单项请求 */
export interface OrderItemRequest {
  itemType: ItemType
  itemId: number
  itemName: string
  quantity: number
  unitPrice: number
  discount: number
}

/** 支付请求 */
export interface PaymentRequest {
  paymentMethod: PaymentMethod
  amount: number
}

// ==================== 预约相关 ====================

/** 预约信息 */
export interface AppointmentInfo {
  id: number
  customerId: number
  customerName: string
  serviceId: number
  serviceName: string
  staffId: number
  staffName: string
  appointDate: string
  appointTime: string
  endTime: string
  status: AppointmentStatus
  remark: string
  createTime: string
}

/** 创建预约请求 */
export interface CreateAppointmentRequest {
  customerId: number
  serviceId: number
  staffId: number
  appointDate: string
  appointTime: string
  remark: string
}

// ==================== 报表相关 ====================

/** 日报 */
export interface DailyReportInfo {
  date: string
  totalRevenue: number
  refundAmount: number
  netRevenue: number
  serviceConsumptionCost: number
  productCost: number
  dailyExpense: number
  netProfit: number
  rechargeAmount: number
  paymentSummaries: PaymentMethodSummary[]
}

/** 支付方式汇总 */
export interface PaymentMethodSummary {
  paymentMethod: PaymentMethod
  amount: number
}

/** 营收明细 */
export interface RevenueDetailInfo {
  orderNo: string
  itemName: string
  itemType: ItemType
  quantity: number
  unitPrice: number
  subTotal: number
  paymentMethod: PaymentMethod
  createTime: string
}

/** 消耗明细 */
export interface ConsumptionDetailInfo {
  productName: string
  quantity: number
  costPrice: number
  costTotal: number
  relatedService: string
  createTime: string
}

// ==================== 支出相关 ====================

/** 支出分类 */
export interface ExpenseCategoryInfo {
  id: number
  name: string
  sort: number
}

/** 支出记录 */
export interface ExpenseInfo {
  id: number
  expenseCategoryId: number
  categoryName: string
  amount: number
  remark: string
  expenseDate: string
  createTime: string
  createUserName: string
}

/** 创建支出请求 */
export interface CreateExpenseRequest {
  expenseCategoryId: number
  amount: number
  remark: string
  expenseDate: string
}

// ==================== 仪表盘相关 ====================

/** 仪表盘概览 */
export interface DashboardInfo {
  todayOrderCount: number
  todayRevenue: number
  todayCustomerCount: number
  lowStockCount: number
  pendingAppointmentCount: number
  lowStockProducts: ProductInfo[]
}
