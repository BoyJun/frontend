<template>
  <div class="page-container">
    <div class="page-toolbar">
      <h3>订单管理</h3>
      <div class="toolbar-right">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          style="width: 260px"
          @change="loadData"
        />
        <el-button type="primary" style="margin-left: 12px" @click="$router.push('/orders/create')">
          收银开单
        </el-button>
      </div>
    </div>

    <el-table :data="tableData" border stripe v-loading="loading" style="width: 100%">
      <el-table-column prop="orderNo" label="订单号" width="160" />
      <el-table-column prop="customerName" label="客户" width="100" />
      <el-table-column prop="paidAmount" label="实收金额" width="110">
        <template #default="{ row }">¥{{ (row.paidAmount ?? 0).toFixed(2) }}</template>
      </el-table-column>
      <el-table-column prop="payStatus" label="支付状态" width="90">
        <template #default="{ row }">
          <el-tag :type="payStatusTag(row.payStatus)" size="small">
            {{ payStatusText(row.payStatus) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 'Refunded' ? 'danger' : 'success'" size="small">
            {{ row.status === 'Refunded' ? '已退款' : '已完成' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="时间" width="170">
        <template #default="{ row }">
          {{ row.createTime ? new Date(row.createTime).toLocaleString('zh-CN') : '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="$router.push(`/orders/${row.id}`)">详情</el-button>
          <el-button
            v-if="row.payStatus === 'Paid' && row.status !== 'Refunded'"
            link type="danger" size="small"
            @click="handleRefund(row)"
          >退款</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-wrap">
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        @change="loadData"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as ordersApi from '@/api/orders'

const loading = ref(false)
const tableData = ref<any[]>([])
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)
const dateRange = ref<[string, string] | null>(null)

function payStatusTag(status: string) {
  switch (status) { case 'Paid': return 'success'; case 'Unpaid': return 'warning'; case 'Refunded': return 'danger'; default: return 'info' }
}
function payStatusText(status: string) {
  switch (status) { case 'Paid': return '已支付'; case 'Unpaid': return '未支付'; case 'Refunded': return '已退款'; default: return status }
}

async function loadData() {
  loading.value = true
  try {
    const params: any = { page: page.value, pageSize: pageSize.value }
    if (dateRange.value) { params.startDate = dateRange.value[0]; params.endDate = dateRange.value[1] }
    const res = await ordersApi.getOrderList(params)
    const data = res.data
    if (data?.items) { tableData.value = data.items; total.value = data.total }
    else if (Array.isArray(data)) { tableData.value = data; total.value = data.length }
  } catch { tableData.value = [] }
  finally { loading.value = false }
}

async function handleRefund(row: any) {
  await ElMessageBox.confirm(`确定要退款订单「${row.orderNo}」吗？退款后库存和会员余额将自动回退。`, '退款确认', {
    confirmButtonText: '确定退款', cancelButtonText: '取消', type: 'warning'
  })
  try {
    await ordersApi.refundOrder(row.id)
    ElMessage.success('退款成功')
    await loadData()
  } catch { /* */ }
}

onMounted(loadData)
</script>

<style scoped>
.page-container { padding: 24px; }
.page-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.page-toolbar h3 { margin: 0; font-size: 17px; }
.toolbar-right { display: flex; align-items: center; }
.pagination-wrap { margin-top: 16px; display: flex; justify-content: flex-end; }
</style>
