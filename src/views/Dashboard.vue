<template>
  <div class="dashboard-container">
    <h2 style="margin: 0 0 20px; font-size: 20px; color: #303133;">仪表盘</h2>

    <el-row :gutter="20">
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>今日订单</span>
              <el-icon :size="24" color="#409EFF"><Document /></el-icon>
            </div>
          </template>
          <div class="card-value">{{ todayOrders }}</div>
          <div class="card-sub">笔已完成订单</div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>低库存预警</span>
              <el-icon :size="24" color="#E6A23C"><WarningFilled /></el-icon>
            </div>
          </template>
          <div class="card-value" :style="{ color: lowStockCount > 0 ? '#E6A23C' : '#67C23A' }">
            {{ lowStockCount }}
          </div>
          <div class="card-sub">个产品库存不足</div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>总客户数</span>
              <el-icon :size="24" color="#67C23A"><UserFilled /></el-icon>
            </div>
          </template>
          <div class="card-value">{{ totalCustomers }}</div>
          <div class="card-sub">位注册客户</div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import * as dashboardApi from '@/api/dashboard'

const todayOrders = ref(0)
const lowStockCount = ref(0)
const totalCustomers = ref(0)

onMounted(async () => {
  try {
    const res = await dashboardApi.getDashboard()
    const data = res.data
    if (data) {
      todayOrders.value = data.todayOrderCount ?? 0
      lowStockCount.value = data.lowStockCount ?? 0
      totalCustomers.value = data.todayCustomerCount ?? 0
    }
  } catch { /* */ }
})
</script>

<style scoped>
.dashboard-container {
  padding: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 15px;
  font-weight: 500;
}

.card-value {
  font-size: 36px;
  font-weight: 700;
  text-align: center;
  padding: 10px 0;
  color: #303133;
}

.card-sub {
  text-align: center;
  font-size: 13px;
  color: #909399;
}
</style>
