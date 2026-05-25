import request from './request'

/** 获取服务分类列表 */
export function getList() {
  return request.get<any>('/service-categories')
}

/** 创建服务分类 */
export function create(data: any) {
  return request.post<any>('/service-categories', data)
}

/** 更新服务分类 */
export function update(id: number, data: any) {
  return request.put<any>(`/service-categories/${id}`, data)
}

/** 删除服务分类 */
export function remove(id: number) {
  return request.delete<any>(`/service-categories/${id}`)
}
