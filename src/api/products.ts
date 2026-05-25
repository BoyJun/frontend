import request from './request'

/** 获取产品列表 */
export function getList(params?: any) {
  return request.get<any>('/products', { params })
}

/** 获取产品详情 */
export function getById(id: number) {
  return request.get<any>(`/products/${id}`)
}

/** 创建产品 */
export function create(data: any) {
  return request.post<any>('/products', data)
}

/** 更新产品 */
export function update(id: number, data: any) {
  return request.put<any>(`/products/${id}`, data)
}

/** 切换启用/停用 */
export function toggleActive(id: number) {
  return request.put<any>(`/products/${id}/toggle`)
}

/** 删除产品 */
export function remove(id: number) {
  return request.delete<any>(`/products/${id}`)
}
