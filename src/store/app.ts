import { defineStore } from 'pinia'
import { ref } from 'vue'

/**
 * 应用级状态管理
 * 管理侧边栏折叠、全局加载等通用状态
 */
export const useAppStore = defineStore('app', () => {
  // ==================== 状态 ====================

  /** 侧边栏是否折叠 */
  const sidebarCollapsed = ref<boolean>(false)

  /** 全局加载状态 */
  const loading = ref<boolean>(false)

  // ==================== 方法 ====================

  /** 切换侧边栏折叠状态 */
  function toggleSidebar(): void {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  /** 设置全局加载状态 */
  function setLoading(value: boolean): void {
    loading.value = value
  }

  return {
    sidebarCollapsed,
    loading,
    toggleSidebar,
    setLoading
  }
})
