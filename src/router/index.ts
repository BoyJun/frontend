import { createRouter, createWebHashHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/store/auth'

// 懒加载页面组件
const Layout = () => import('@/views/Layout.vue')
const Login = () => import('@/views/Login.vue')
const Dashboard = () => import('@/views/Dashboard.vue')
const NotFound = () => import('@/views/NotFound.vue')

// 路由配置
const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { title: '登录', requiresAuth: false }
  },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: Dashboard,
        meta: { title: '仪表盘' }
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import('@/views/users/UserList.vue'),
        meta: { title: '用户管理' }
      },
      {
        path: 'customers',
        name: 'Customers',
        component: () => import('@/views/customers/CustomerList.vue'),
        meta: { title: '客户管理' }
      },
      {
        path: 'customers/:id',
        name: 'CustomerDetail',
        component: () => import('@/views/customers/CustomerDetail.vue'),
        meta: { title: '客户详情' }
      },
      {
        path: 'services',
        name: 'Services',
        component: () => import('@/views/services/ServiceList.vue'),
        meta: { title: '服务管理' }
      },
      {
        path: 'service-categories',
        name: 'ServiceCategories',
        component: () => import('@/views/services/ServiceCategoryList.vue'),
        meta: { title: '服务分类' }
      },
      {
        path: 'products',
        name: 'Products',
        component: () => import('@/views/products/ProductList.vue'),
        meta: { title: '产品管理' }
      },
      {
        path: 'product-categories',
        name: 'ProductCategories',
        component: () => import('@/views/products/ProductCategoryList.vue'),
        meta: { title: '产品分类' }
      },
      {
        path: 'stock',
        name: 'StockList',
        component: () => import('@/views/stock/StockList.vue'),
        meta: { title: '库存管理' }
      },
      {
        path: 'orders',
        name: 'OrderList',
        component: () => import('@/views/orders/OrderList.vue'),
        meta: { title: '订单管理' }
      },
      {
        path: 'orders/create',
        name: 'OrderCreate',
        component: () => import('@/views/orders/OrderCreate.vue'),
        meta: { title: '收银开单' }
      },
      {
        path: 'orders/:id',
        name: 'OrderDetail',
        component: () => import('@/views/orders/OrderDetail.vue'),
        meta: { title: '订单详情' }
      },
      {
        path: 'reports',
        name: 'DailyReport',
        component: () => import('@/views/reports/DailyReport.vue'),
        meta: { title: '日报' }
      },
      {
        path: 'history-report',
        name: 'HistoryReport',
        component: () => import('@/views/reports/HistoryReport.vue'),
        meta: { title: '历史报表' }
      },
      {
        path: 'expenses',
        name: 'Expenses',
        component: () => import('@/views/expenses/ExpenseList.vue'),
        meta: { title: '日常支出' }
      },
      {
        path: 'appointments',
        name: 'Appointments',
        component: () => import('@/views/appointments/AppointmentList.vue'),
        meta: { title: '预约管理' }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFound,
    meta: { title: '404', requiresAuth: false }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

// ==================== 路由守卫 ====================
router.beforeEach((to, _from, next) => {
  // 设置页面标题
  if (to.meta?.title) {
    document.title = `${to.meta.title} - 美容店管理系统`
  }

  // 检查是否需要认证
  if (to.meta?.requiresAuth !== false) {
    const authStore = useAuthStore()
    if (!authStore.token) {
      next({ name: 'Login', query: { redirect: to.fullPath } })
      return
    }
  }

  next()
})

export default router
