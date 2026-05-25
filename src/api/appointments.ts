import request from './request'

/** 获取预约列表 */
export function getList(params?: any) {
  return request.get<any>('/appointments', { params })
}

/** 创建预约 */
export function create(data: any) {
  return request.post<any>('/appointments', data)
}

/** 更新预约状态 */
export function updateStatus(id: number, status: string) {
  return request.put<any>(`/appointments/${id}/status`, status)
}

/** 删除预约 */
export function remove(id: number) {
  return request.delete<any>(`/appointments/${id}`)
}
