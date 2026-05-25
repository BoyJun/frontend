import request from './request'

/** 登录 */
export function login(data: { username: string; password: string }) {
  return request.post<any>('/auth/login', data)
}

/** 修改密码 */
export function changePassword(data: { oldPassword: string; newPassword: string }) {
  return request.post<any>('/auth/change-password', data)
}
