import request from './request'

/** 获取产品分类列表 */
export function getList() {
  return request.get<any>('/product-categories')
}

/** 创建产品分类 */
export function create(data: any) {
  return request.post<any>('/product-categories', data)
}

/** 更新产品分类 */
export function update(id: number, data: any) {
  return request.put<any>(`/product-categories/${id}`, data)
}

/** 删除产品分类 */
export function remove(id: number) {
  return request.delete<any>(`/product-categories/${id}`)
}
