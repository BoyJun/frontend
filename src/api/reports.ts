import request from './request'

/** 获取日报 */
export function getDailyReport(date?: string) {
  return request.get<any>('/reports/daily', { params: date ? { date } : {} })
}
