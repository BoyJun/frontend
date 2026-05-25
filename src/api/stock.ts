import request from './request'

/** 获取库存列表 */
export function getStockList() {
  return request.get<any>('/stock')
}

/** 获取低库存产品 */
export function getLowStockProducts() {
  return request.get<any>('/stock/low-stock')
}

/** 获取产品库存变动记录 */
export function getStockRecords(productId: number) {
  return request.get<any>(`/stock/${productId}/records`)
}

/** 采购入库 */
export function stockIn(data: { productId: number; quantity: number; price: number; remark?: string }) {
  return request.post<any>('/stock/in', data)
}
