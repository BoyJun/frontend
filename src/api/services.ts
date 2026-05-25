import request from './request'

/** 获取服务项目列表 */
export function getList(params?: any) {
  return request.get<any>('/services', { params })
}

/** 获取服务项目详情 */
export function getById(id: number) {
  return request.get<any>(`/services/${id}`)
}

/** 创建服务项目 */
export function create(data: any) {
  return request.post<any>('/services', data)
}

/** 更新服务项目 */
export function update(id: number, data: any) {
  return request.put<any>(`/services/${id}`, data)
}

/** 切换启用/停用 */
export function toggleActive(id: number) {
  return request.put<any>(`/services/${id}/toggle`)
}

/** 删除服务项目 */
export function remove(id: number) {
  return request.delete<any>(`/services/${id}`)
}
