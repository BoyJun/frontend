import request from './request'

/** 获取用户列表 */
export function getList(params?: any) {
  return request.get<any>('/users', { params })
}

/** 获取用户详情 */
export function getById(id: number) {
  return request.get<any>(`/users/${id}`)
}

/** 创建用户 */
export function create(data: any) {
  return request.post<any>('/users', data)
}

/** 更新用户 */
export function update(id: number, data: any) {
  return request.put<any>(`/users/${id}`, data)
}

/** 删除用户 */
export function remove(id: number) {
  return request.delete<any>(`/users/${id}`)
}

/** 修改用户密码 */
export function updatePassword(id: number, data: { oldPassword?: string; newPassword: string }) {
  return request.put<any>(`/users/${id}/password`, data)
}
