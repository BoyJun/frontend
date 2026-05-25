<template>
  <div class="page-container" v-loading="loading">
    <div class="page-toolbar">
      <div class="toolbar-left">
        <el-button @click="$router.push('/orders')"><el-icon><ArrowLeft /></el-icon>返回</el-button>
        <h3>订单详情</h3>
      </div>
      <el-button v-if="order?.payStatus === 'Paid' && order?.status !== 'Refunded'" type="danger" @click="handleRefund">
        退款
      </el-button>
    </div>

    <template v-if="order">
      <!-- 基本信息 -->
      <el-card shadow="never" style="margin-bottom: 16px">
        <el-descriptions :column="3" border>
          <el-descriptions-item label="订单号">{{ order.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="客户">{{ order.customerName }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="order.status === 'Refunded' ? 'danger' : 'success'">
              {{ order.status === 'Refunded' ? '已退款' : '已完成' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="原价合计">¥{{ (order.totalAmount ?? 0).toFixed(2) }}</el-descriptions-item>
          <el-descriptions-item label="折扣金额">-¥{{ (order.discountAmount ?? 0).toFixed(2) }}</el-descriptions-item>
          <el-descriptions-item label="实收金额">
            <strong style="font-size: 18px; color: #409EFF">¥{{ (order.paidAmount ?? 0).toFixed(2) }}</strong>
          </el-descriptions-item>
          <el-descriptions-item label="备注">{{ order.remark || '-' }}</el-descriptions-item>
          <el-descriptions-item label="操作人">{{ order.createUserName }}</el-descriptions-item>
          <el-descriptions-item label="时间">{{ order.createTime ? new Date(order.createTime).toLocaleString('zh-CN') : '-' }}</el-descriptions-item>
        </el-descriptions>
      </el-card>

      <!-- 订单明细 -->
      <el-card shadow="never" style="margin-bottom: 16px">
        <template #header><strong>订单明细</strong></template>
        <el-table :data="order.items" border size="small">
          <el-table-column type="index" width="50" />
          <el-table-column prop="itemName" label="项目/产品" />
          <el-table-column prop="itemType" label="类型" width="80">
            <template #default="{ row }">{{ row.itemType === 'Service' ? '服务' : '产品' }}</template>
          </el-table-column>
          <el-table-column prop="quantity" label="数量" width="60" />
          <el-table-column prop="unitPrice" label="单价" width="90">
            <template #default="{ row }">¥{{ (row.unitPrice ?? 0).toFixed(2) }}</template>
          </el-table-column>
          <el-table-column prop="discount" label="折扣" width="80">
            <template #default="{ row }">¥{{ (row.discount ?? 0).toFixed(2) }}</template>
          </el-table-column>
          <el-table-column label="小计" width="100">
            <template #default="{ row }">¥{{ (row.subTotal ?? 0).toFixed(2) }}</template>
          </el-table-column>
        </el-table>
      </el-card>

      <!-- 支付记录 -->
      <el-card shadow="never">
        <template #header><strong>支付记录</strong></template>
        <el-table :data="order.payments" border size="small">
          <el-table-column type="index" width="50" />
          <el-table-column prop="paymentMethod" label="支付方式" width="120">
            <template #default="{ row }">
              <el-tag size="small">{{ paymentMethodName(row.paymentMethod) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="amount" label="金额" width="120">
            <template #default="{ row }">¥{{ (row.amount ?? 0).toFixed(2) }}</template>
          </el-table-column>
          <el-table-column prop="createTime" label="时间">
            <template #default="{ row }">{{ row.createTime ? new Date(row.createTime).toLocaleString('zh-CN') : '-' }}</template>
          </el-table-column>
        </el-table>
      </el-card>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as ordersApi from '@/api/orders'

const route = useRoute()
const loading = ref(false)
const order = ref<any>(null)

function paymentMethodName(m: string) {
  const map: Record<string, string> = { Cash: '现金', WeChat: '微信', Alipay: '支付宝', BankCard: '银行卡', MemberBalance: '会员余额' }
  return map[m] || m
}

async function loadOrder() {
  const id = Number(route.params.id)
  if (!id) return
  loading.value = true
  try {
    const res = await ordersApi.getOrderById(id)
    order.value = res.data
  } catch { /* */ }
  finally { loading.value = false }
}

async function handleRefund() {
  const id = Number(route.params.id)
  await ElMessageBox.confirm('确定要退款吗？库存和会员余额将自动回退。', '退款确认', {
    confirmButtonText: '确定退款', cancelButtonText: '取消', type: 'warning'
  })
  try {
    await ordersApi.refundOrder(id)
    ElMessage.success('退款成功')
    await loadOrder()
  } catch { /* */ }
}

onMounted(loadOrder)
</script>

<style scoped>
.page-container { padding: 24px; }
.page-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.toolbar-left { display: flex; align-items: center; gap: 12px; }
.toolbar-left h3 { margin: 0; font-size: 17px; }
</style>
