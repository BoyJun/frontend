import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserInfo } from '@/types'

// Token 存储键名
const TOKEN_KEY = 'beautyshop_token'
const USER_KEY = 'beautyshop_user'

/**
 * 认证状态管理
 * 管理 JWT Token 和用户信息，支持登录/登出/Token 持久化
 */
export const useAuthStore = defineStore('auth', () => {
  // ==================== 状态 ====================

  /** JWT Token */
  const token = ref<string>(localStorage.getItem(TOKEN_KEY) || '')

  /** 当前登录用户信息 */
  const user = ref<UserInfo | null>(() => {
    const stored = localStorage.getItem(USER_KEY)
    return stored ? JSON.parse(stored) : null
  })

  // ==================== 计算属性 ====================

  /** 是否已登录 */
  const isLoggedIn = computed(() => !!token.value)

  /** 当前用户角色 */
  const role = computed(() => user.value?.role || '')

  /** 是否为管理员 */
  const isAdmin = computed(() => user.value?.role === 'Admin')

  // ==================== 方法 ====================

  /**
   * 登录：保存 Token 和用户信息到 state 和 localStorage
   * @param accessToken JWT Token
   * @param userInfo 用户信息
   */
  function login(accessToken: string, userInfo: UserInfo): void {
    token.value = accessToken
    user.value = userInfo

    localStorage.setItem(TOKEN_KEY, accessToken)
    localStorage.setItem(USER_KEY, JSON.stringify(userInfo))
  }

  /**
   * 登出：清除 Token 和用户信息
   */
  function logout(): void {
    token.value = ''
    user.value = null

    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  }

  return {
    token,
    user,
    isLoggedIn,
    role,
    isAdmin,
    login,
    logout
  }
})
