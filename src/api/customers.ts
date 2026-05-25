import request from './request'

/** 获取客户列表 */
export function getList(params?: any) {
  return request.get<any>('/customers', { params })
}

/** 获取客户详情 */
export function getById(id: number) {
  return request.get<any>(`/customers/${id}`)
}

/** 创建客户 */
export function create(data: any) {
  return request.post<any>('/customers', data)
}

/** 更新客户 */
export function update(id: number, data: any) {
  return request.put<any>(`/customers/${id}`, data)
}

/** 删除客户 */
export function remove(id: number) {
  return request.delete<any>(`/customers/${id}`)
}

/** 获取客户消费历史 */
export function getOrders(id: number) {
  return request.get<any>(`/customers/${id}/orders`)
}

/** 获取客户充值记录 */
export function getRechargeRecords(id: number) {
  return request.get<any>(`/customers/${id}/recharge-records`)
}

/** 会员充值 */
export function recharge(data: { customerId: number; amount: number; paymentMethod: string }) {
  return request.post<any>('/customers/recharge', data)
}
