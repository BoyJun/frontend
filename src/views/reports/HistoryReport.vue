<template>
  <div class="page-container">
    <div class="page-toolbar">
      <h3>历史报表</h3>
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始"
        end-placeholder="结束"
        value-format="YYYY-MM-DD"
        style="width: 260px"
        @change="loadList"
      />
    </div>

    <el-table :data="tableData" border stripe v-loading="loading">
      <el-table-column prop="date" label="日期" width="120" />
      <el-table-column label="营收" width="120">
        <template #default="{ row }">¥{{ (row.netRevenue??0).toFixed(2) }}</template>
      </el-table-column>
      <el-table-column label="消耗成本" width="120">
        <template #default="{ row }">¥{{ (row.totalConsumptionCost??0).toFixed(2) }}</template>
      </el-table-column>
      <el-table-column label="日常支出" width="120">
        <template #default="{ row }">¥{{ (row.dailyExpense??0).toFixed(2) }}</template>
      </el-table-column>
      <el-table-column label="净利润" width="120">
        <template #default="{ row }">
          <span :style="{ color: row.netProfit >= 0 ? '#67C23A' : '#F56C6C', fontWeight: 'bold' }">
            ¥{{ (row.netProfit??0).toFixed(2) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="orderCount" label="订单数" width="80" />
      <el-table-column label="充值" width="100">
        <template #default="{ row }">¥{{ (row.rechargeAmount??0).toFixed(2) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="80">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="$router.push(`/reports?date=${row.date}`)">详情</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-wrap" v-if="total > 10">
      <el-pagination v-model:current-page="page" :page-size="10" :total="total" layout="prev, pager, next" @change="loadList" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import * as reportsApi from '@/api/reports'

const loading = ref(false)
const tableData = ref<any[]>([])
const dateRange = ref<any>(null)
const page = ref(1)
const total = ref(0)

async function loadList() {
  if (!dateRange.value) return
  loading.value = true
  const start = new Date(dateRange.value[0])
  const end = new Date(dateRange.value[1])
  const days: string[] = []
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    days.push(d.toISOString().slice(0, 10))
  }

  const results: any[] = []
  for (const day of days.slice((page.value - 1) * 10, page.value * 10)) {
    try {
      const res = await reportsApi.getDailyReport(day)
      if (res.data) results.push(res.data)
    } catch { /* */ }
  }
  tableData.value = results
  total.value = days.length
  loading.value = false
}

onMounted(() => {
  const end = new Date()
  const start = new Date()
  start.setDate(start.getDate() - 7)
  dateRange.value = [start.toISOString().slice(0, 10), end.toISOString().slice(0, 10)]
  loadList()
})
</script>

<style scoped>
.page-container { padding: 24px; }
.page-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.page-toolbar h3 { margin: 0; font-size: 17px; }
.pagination-wrap { margin-top: 16px; display: flex; justify-content: flex-end; }
</style>
