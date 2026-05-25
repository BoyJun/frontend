<template>
  <div class="page-container">
    <div class="page-toolbar">
      <div class="toolbar-left">
        <el-button @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon>返回
        </el-button>
        <h3>客户详情</h3>
      </div>
      <el-button type="success" @click="goCreateOrder">
        <el-icon><Plus /></el-icon>一键开单
      </el-button>
    </div>

    <el-row :gutter="16" v-loading="loading">
      <!-- 基本信息 -->
      <el-col :span="8">
        <el-card shadow="never">
          <template #header><strong>基本信息</strong></template>
          <el-descriptions :column="1" border size="small">
            <el-descriptions-item label="姓名">{{ customer?.name }}</el-descriptions-item>
            <el-descriptions-item label="手机号">{{ customer?.phone || '-' }}</el-descriptions-item>
            <el-descriptions-item label="性别">{{ customer?.gender || '-' }}</el-descriptions-item>
            <el-descriptions-item label="生日">{{ customer?.birthday || '-' }}</el-descriptions-item>
            <el-descriptions-item label="备注">{{ customer?.remark || '-' }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>

      <!-- 余额信息 -->
      <el-col :span="8">
        <el-card shadow="never">
          <template #header><strong>账户信息</strong></template>
          <div class="balance-section">
            <div class="balance-item">
              <span class="balance-label">当前余额</span>
              <span class="balance-value">¥{{ ((customer?.balance) ?? 0).toFixed(2) }}</span>
            </div>
            <div class="balance-item">
              <span class="balance-label">累计充值</span>
              <span class="balance-number">¥{{ ((customer?.totalRecharge) ?? 0).toFixed(2) }}</span>
            </div>
            <div class="balance-item">
              <span class="balance-label">累计消费</span>
              <span class="balance-number">¥{{ ((customer?.totalSpent) ?? 0).toFixed(2) }}</span>
            </div>
          </div>
          <el-button type="primary" style="margin-top: 16px; width: 100%" @click="rechargeVisible = true">
            充值
          </el-button>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="never">
          <template #header><strong>创建时间</strong></template>
          <div style="font-size: 14px; color: #606266;">
            {{ customer?.createTime ? new Date(customer.createTime).toLocaleString('zh-CN') : '-' }}
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 消费历史 & 充值记录 -->
    <el-card shadow="never" style="margin-top: 16px">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="消费历史" name="orders">
          <el-table :data="orders" border stripe>
            <el-table-column prop="orderNo" label="订单号" width="180" />
            <el-table-column prop="paidAmount" label="实收金额" width="120">
              <template #default="{ row }">¥{{ (row.paidAmount ?? 0).toFixed(2) }}</template>
            </el-table-column>
            <el-table-column prop="createTime" label="时间" width="170">
              <template #default="{ row }">
                {{ row.createTime ? new Date(row.createTime).toLocaleString('zh-CN') : '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="payStatus" label="状态" width="80">
              <template #default="{ row }">
                <el-tag :type="row.payStatus === 'Paid' ? 'success' : 'info'" size="small">
                  {{ row.payStatus === 'Paid' ? '已付' : row.payStatus }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
          <div v-if="orders.length === 0" class="empty-text">暂无消费记录</div>
        </el-tab-pane>

        <el-tab-pane label="充值记录" name="recharges">
          <el-table :data="recharges" border stripe>
            <el-table-column prop="amount" label="充值金额" width="120">
              <template #default="{ row }">¥{{ (row.amount ?? 0).toFixed(2) }}</template>
            </el-table-column>
            <el-table-column prop="paymentMethod" label="支付方式" width="120" />
            <el-table-column prop="createTime" label="时间" width="170">
              <template #default="{ row }">
                {{ row.createTime ? new Date(row.createTime).toLocaleString('zh-CN') : '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="remark" label="备注" />
          </el-table>
          <div v-if="recharges.length === 0" class="empty-text">暂无充值记录</div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 充值弹窗 -->
    <el-dialog v-model="rechargeVisible" title="会员充值" width="420px" :close-on-click-modal="false">
      <el-form ref="rechargeFormRef" :model="rechargeForm" label-width="80px">
        <el-form-item label="充值金额">
          <el-input-number
            v-model="rechargeForm.amount"
            :min="0.01"
            :precision="2"
            style="width: 100%"
            placeholder="请输入充值金额"
          />
        </el-form-item>
        <el-form-item label="支付方式">
          <el-select v-model="rechargeForm.paymentMethod" style="width: 100%" placeholder="请选择支付方式">
            <el-option label="现金" value="Cash" />
            <el-option label="微信" value="WeChat" />
            <el-option label="支付宝" value="Alipay" />
            <el-option label="银行卡" value="BankCard" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rechargeVisible = false">取消</el-button>
        <el-button type="primary" :loading="rechargeLoading" @click="handleRecharge">确定充值</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as customersApi from '@/api/customers'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const activeTab = ref('orders')

const customer = ref<any>(null)
const orders = ref<any[]>([])
const recharges = ref<any[]>([])

const rechargeVisible = ref(false)
const rechargeLoading = ref(false)
const rechargeForm = reactive({
  amount: 100,
  paymentMethod: 'Cash'
})

async function loadCustomer() {
  const id = Number(route.params.id)
  if (!id) return

  loading.value = true
  try {
    const res = await customersApi.getById(id)
    customer.value = res.data
    await Promise.all([loadOrders(), loadRecharges()])
  } catch {
    // 错误已处理
  } finally {
    loading.value = false
  }
}

async function loadOrders() {
  const id = Number(route.params.id)
  try {
    const res = await customersApi.getOrders(id)
    orders.value = Array.isArray(res.data) ? res.data : res.data?.items || []
  } catch { orders.value = [] }
}

async function loadRecharges() {
  const id = Number(route.params.id)
  try {
    const res = await customersApi.getRechargeRecords(id)
    recharges.value = Array.isArray(res.data) ? res.data : res.data?.items || []
  } catch { recharges.value = [] }
}

async function handleRecharge() {
  if (rechargeForm.amount <= 0) {
    ElMessage.warning('请输入有效的充值金额')
    return
  }

  rechargeLoading.value = true
  try {
    await customersApi.recharge({
      customerId: Number(route.params.id),
      amount: rechargeForm.amount,
      paymentMethod: rechargeForm.paymentMethod
    })
    ElMessage.success('充值成功')
    rechargeVisible.value = false
    rechargeForm.amount = 100
    await loadCustomer()
  } catch {
    // 错误已处理
  } finally {
    rechargeLoading.value = false
  }
}

function goCreateOrder() {
  router.push(`/pos/create?customerId=${route.params.id}`)
}

onMounted(loadCustomer)
</script>

<style scoped>
.page-container { padding: 24px; }
.page-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.toolbar-left { display: flex; align-items: center; gap: 12px; }
.toolbar-left h3 { margin: 0; font-size: 17px; }
.balance-section { display: flex; flex-direction: column; gap: 12px; }
.balance-item { display: flex; justify-content: space-between; align-items: center; }
.balance-label { font-size: 14px; color: #909399; }
.balance-value { font-size: 28px; font-weight: 700; color: #409EFF; }
.balance-number { font-size: 16px; color: #303133; }
.empty-text { text-align: center; padding: 40px; color: #909399; font-size: 14px; }
</style>
