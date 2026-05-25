import request from './request'

/** 获取支出分类 */
export function getCategories() {
  return request.get<any>('/expenses/categories')
}

/** 获取支出记录 */
export function getList(date?: string) {
  return request.get<any>('/expenses', { params: date ? { date } : {} })
}

/** 录入支出 */
export function create(data: { expenseCategoryId: number; amount: number; remark?: string; expenseDate?: string }) {
  return request.post<any>('/expenses', data)
}

/** 删除支出 */
export function remove(id: number) {
  return request.delete<any>(`/expenses/${id}`)
}
