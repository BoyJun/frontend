import request from './request'

/** 创建订单（收银开单） */
export function createOrder(data: any) {
  return request.post<any>('/orders', data)
}

/** 获取订单列表 */
export function getOrderList(params?: any) {
  return request.get<any>('/orders', { params })
}

/** 获取今日订单 */
export function getTodayOrders() {
  return request.get<any>('/orders/today')
}

/** 获取订单详情 */
export function getOrderById(id: number) {
  return request.get<any>(`/orders/${id}`)
}

/** 退款 */
export function refundOrder(id: number) {
  return request.put<any>(`/orders/${id}/refund`)
}
