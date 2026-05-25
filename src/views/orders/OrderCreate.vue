<template>
  <div class="page-container">
    <div class="page-toolbar">
      <h3>收银开单</h3>
      <el-button @click="$router.push('/orders')">返回订单列表</el-button>
    </div>

    <!-- 步骤条 -->
    <el-steps :active="step" align-center finish-status="success" style="margin-bottom: 24px">
      <el-step title="选择客户" />
      <el-step title="选择项目/产品" />
      <el-step title="收款确认" />
    </el-steps>

    <!-- Step 1: 选择客户 -->
    <el-card v-if="step === 1" shadow="never">
      <h4 style="margin-bottom:16px">选择客户</h4>
      <CustomerSelect v-model="customerId" />
      <div style="margin-top: 20px; text-align: right">
        <el-button type="primary" :disabled="!customerId" @click="step = 2">下一步</el-button>
      </div>
    </el-card>

    <!-- Step 2: 选择项目/产品 -->
    <el-card v-if="step === 2" shadow="never">
      <el-tabs v-model="itemTab">
        <el-tab-pane label="服务项目" name="service">
          <ServiceItemPicker v-model="serviceItems" />
        </el-tab-pane>
        <el-tab-pane label="零售产品" name="product">
          <ProductItemPicker v-model="productItems" />
        </el-tab-pane>
      </el-tabs>

      <el-divider />

      <!-- 整单折扣 -->
      <div style="margin-bottom:16px">
        <span style="font-weight:500">整单折扣：</span>
        <DiscountInput v-model="discountAmount" :original-amount="originalAmount" />
      </div>

      <!-- 金额汇总 -->
      <el-descriptions :column="3" border size="small">
        <el-descriptions-item label="服务小计">¥{{ serviceSubtotal.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="产品小计">¥{{ productSubtotal.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="原价合计">¥{{ originalAmount.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="整单折扣">-¥{{ discountAmount.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="应付金额">
          <strong style="font-size:18px; color:#E6A23C">¥{{ payableAmount.toFixed(2) }}</strong>
        </el-descriptions-item>
      </el-descriptions>

      <div style="margin-top: 20px; display: flex; justify-content: space-between">
        <el-button @click="step = 1">上一步</el-button>
        <el-button type="primary" :disabled="allItems.length === 0" @click="step = 3">下一步</el-button>
      </div>
    </el-card>

    <!-- Step 3: 收款 -->
    <el-card v-if="step === 3" shadow="never">
      <PaymentForm v-model="paymentList" :amount="payableAmount" :customer-balance="customerBalance" />

      <el-divider />

      <el-descriptions :column="2" border size="small">
        <el-descriptions-item label="应付">¥{{ payableAmount.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="已付">¥{{ totalPaid.toFixed(2) }}</el-descriptions-item>
      </el-descriptions>

      <div style="margin-top: 20px; display: flex; justify-content: space-between">
        <el-button @click="step = 2">上一步</el-button>
        <el-button type="success" size="large" :loading="submitting" @click="submitOrder">
          确认收款
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import CustomerSelect from '@/components/order/CustomerSelect.vue'
import ServiceItemPicker from '@/components/order/ServiceItemPicker.vue'
import ProductItemPicker from '@/components/order/ProductItemPicker.vue'
import DiscountInput from '@/components/order/DiscountInput.vue'
import PaymentForm from '@/components/order/PaymentForm.vue'
import * as ordersApi from '@/api/orders'
import * as customersApi from '@/api/customers'

const route = useRoute()
const router = useRouter()

const step = ref(1)
const itemTab = ref('service')
const customerId = ref<number | null>(null)
const customerBalance = ref(0)
const serviceItems = ref<any[]>([])
const productItems = ref<any[]>([])
const discountAmount = ref(0)
const paymentList = ref<{ method: string; amount: number }[]>([{ method: 'Cash', amount: 0 }])
const submitting = ref(false)

const allItems = computed(() => [...serviceItems.value, ...productItems.value])

const serviceSubtotal = computed(() =>
  serviceItems.value.reduce((s, i) => s + (i.quantity * i.unitPrice - i.discount), 0)
)
const productSubtotal = computed(() =>
  productItems.value.reduce((s, i) => s + (i.quantity * i.unitPrice - i.discount), 0)
)
const originalAmount = computed(() => serviceSubtotal.value + productSubtotal.value)
const payableAmount = computed(() => Math.max(0, originalAmount.value - discountAmount.value))
const totalPaid = computed(() => paymentList.value.reduce((s, p) => s + (p.amount || 0), 0))

// 从 URL 参数预填客户
onMounted(async () => {
  const cid = route.query.customerId
  if (cid) {
    customerId.value = Number(cid)
    try {
      const res = await customersApi.getById(Number(cid))
      customerBalance.value = res.data?.balance ?? 0
    } catch { /* */ }
  }
})

// 监听客户变化获取余额
import { watch } from 'vue'
watch(customerId, async (id) => {
  if (id) {
    try {
      const res = await customersApi.getById(id)
      customerBalance.value = res.data?.balance ?? 0
    } catch { customerBalance.value = 0 }
  } else {
    customerBalance.value = 0
  }
})

async function submitOrder() {
  if (!customerId.value) { ElMessage.warning('请选择客户'); return }
  if (allItems.value.length === 0) { ElMessage.warning('请添加服务或产品'); return }
  if (totalPaid.value <= 0) { ElMessage.warning('请输入支付金额'); return }

  submitting.value = true
  try {
    await ordersApi.createOrder({
      customerId: customerId.value,
      items: allItems.value,
      payments: paymentList.value.map(p => ({ paymentMethod: p.method, amount: p.amount })),
      discountAmount: discountAmount.value,
      remark: ''
    })
    ElMessage.success('收款成功！')
    router.push('/orders')
  } catch {
    // 错误已处理
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.page-container { padding: 24px; }
.page-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.page-toolbar h3 { margin: 0; font-size: 17px; }
</style>
