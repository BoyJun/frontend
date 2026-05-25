<template>
  <div class="page-container" v-loading="loading">
    <div class="page-toolbar">
      <h3>日营业报表</h3>
      <el-date-picker v-model="reportDate" value-format="YYYY-MM-DD" @change="loadReport" />
    </div>

    <!-- 4 个概览卡片 -->
    <el-row :gutter="16" style="margin-bottom:16px">
      <el-col :span="6">
        <SummaryCard label="当日营收" :value="report.netRevenue" prefix="¥" icon="Money"
          icon-color="#409EFF" bg-color="#ecf5ff" />
      </el-col>
      <el-col :span="6">
        <SummaryCard label="消耗成本" :value="report.totalConsumptionCost" prefix="¥" icon="Watermelon"
          icon-color="#E6A23C" bg-color="#fdf6ec" />
      </el-col>
      <el-col :span="6">
        <SummaryCard label="日常支出" :value="report.dailyExpense" prefix="¥" icon="CreditCard"
          icon-color="#909399" bg-color="#f4f4f5" />
      </el-col>
      <el-col :span="6">
        <SummaryCard label="净利润" :value="report.netProfit" prefix="¥"
          icon="TrendCharts" icon-color="#67C23A" bg-color="#f0f9eb"
          :value-class="report.netProfit >= 0 ? 'positive' : 'negative'"
          :sub="report.netProfit >= 0 ? '盈利' : '亏损'" />
      </el-col>
    </el-row>

    <!-- 详情行 -->
    <el-row :gutter="16" style="margin-bottom:16px">
      <el-col :span="6">
        <el-statistic title="订单数" :value="report.orderCount" />
      </el-col>
      <el-col :span="6">
        <el-statistic title="退款金额" :value="report.refundAmount" prefix="¥" :value-style="{ color: '#F56C6C' }" />
      </el-col>
      <el-col :span="6">
        <el-statistic title="服务消耗" :value="report.serviceConsumptionCost" prefix="¥" />
      </el-col>
      <el-col :span="6">
        <el-statistic title="充值金额" :value="report.rechargeAmount" prefix="¥">
          <template #suffix><el-tag size="small" type="info">不计营收</el-tag></template>
        </el-statistic>
      </el-col>
    </el-row>

    <!-- 支付方式饼图 -->
    <el-card shadow="never" style="margin-bottom:16px" v-if="report.paymentSummaries?.length">
      <template #header><strong>支付方式分布</strong></template>
      <PaymentPieChart :data="report.paymentSummaries.map((p:any) => ({ name: p.paymentMethod, value: p.amount }))" />
    </el-card>

    <!-- 营收明细 -->
    <el-card shadow="never" style="margin-bottom:16px">
      <template #header><strong>营收明细</strong></template>
      <el-table :data="report.revenueDetails" border size="small" max-height="300">
        <el-table-column prop="orderNo" label="订单号" width="140" />
        <el-table-column prop="itemName" label="项目" min-width="120" />
        <el-table-column prop="itemType" label="类型" width="70">
          <template #default="{ row }">{{ row.itemType === 'Service' ? '服务' : '产品' }}</template>
        </el-table-column>
        <el-table-column prop="quantity" label="数量" width="60" />
        <el-table-column prop="unitPrice" label="单价" width="90">
          <template #default="{ row }">¥{{ (row.unitPrice??0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="subTotal" label="小计" width="100">
          <template #default="{ row }">¥{{ (row.subTotal??0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="createTime" label="时间" width="150">
          <template #default="{ row }">{{ row.createTime }}</template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 消耗明细 -->
    <el-card shadow="never" style="margin-bottom:16px">
      <template #header><strong>消耗明细</strong></template>
      <el-table :data="report.consumptionDetails" border size="small" max-height="300">
        <el-table-column prop="productName" label="产品" min-width="120" />
        <el-table-column prop="quantity" label="数量" width="80" />
        <el-table-column prop="costPrice" label="成本价" width="90">
          <template #default="{ row }">¥{{ (row.costPrice??0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="costTotal" label="成本小计" width="100">
          <template #default="{ row }">¥{{ (row.costTotal??0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="relatedService" label="关联" width="100" />
      </el-table>
    </el-card>

    <!-- 支出明细 -->
    <el-card shadow="never">
      <template #header><strong>日常支出明细</strong></template>
      <el-table :data="report.expenseDetails" border size="small">
        <el-table-column prop="categoryName" label="分类" width="100" />
        <el-table-column prop="amount" label="金额" width="100">
          <template #default="{ row }">¥{{ (row.amount??0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" />
        <el-table-column prop="createTime" label="时间" width="150" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import SummaryCard from '@/components/report/SummaryCard.vue'
import PaymentPieChart from '@/components/report/PaymentPieChart.vue'
import * as reportsApi from '@/api/reports'

const loading = ref(false)
const reportDate = ref(new Date().toISOString().slice(0, 10))

const report = reactive<any>({
  netRevenue: 0, totalConsumptionCost: 0, dailyExpense: 0, netProfit: 0,
  orderCount: 0, refundAmount: 0, serviceConsumptionCost: 0, rechargeAmount: 0,
  paymentSummaries: [], revenueDetails: [], consumptionDetails: [], expenseDetails: []
})

async function loadReport() {
  loading.value = true
  try {
    const res = await reportsApi.getDailyReport(reportDate.value || undefined)
    Object.assign(report, res.data || {})
  } catch { /* */ }
  finally { loading.value = false }
}

onMounted(loadReport)
</script>

<style scoped>
.page-container { padding: 24px; }
.page-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.page-toolbar h3 { margin: 0; font-size: 17px; }
</style>
