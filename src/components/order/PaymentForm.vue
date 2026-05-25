<template>
  <div class="payment-form">
    <div class="payment-header">
      <span class="payable-label">应付金额：</span>
      <span class="payable-amount">¥{{ amount.toFixed(2) }}</span>
    </div>

    <div v-for="(pay, index) in payments" :key="index" class="payment-row">
      <el-select v-model="pay.method" placeholder="支付方式" style="width:140px">
        <el-option label="现金" value="Cash" />
        <el-option label="微信" value="WeChat" />
        <el-option label="支付宝" value="Alipay" />
        <el-option label="银行卡" value="BankCard" />
        <el-option
          v-if="customerBalance !== undefined"
          label="会员余额"
          value="MemberBalance"
        />
      </el-select>
      <el-input-number
        v-model="pay.amount"
        :min="0.01"
        :precision="2"
        placeholder="金额"
        style="width:140px"
      />
      <el-button link type="danger" size="small" @click="removePayment(index)" v-if="payments.length > 1">删除</el-button>
    </div>

    <el-button type="primary" size="small" plain @click="addPayment">
      <el-icon><Plus /></el-icon>添加支付方式
    </el-button>

    <div v-if="changeInfo.show" class="change-info">
      <span>找零：</span><strong>¥{{ changeInfo.amount.toFixed(2) }}</strong>
      <span style="margin-left:16px">剩余未付：</span>
      <strong :style="{ color: unpaid > 0 ? '#E6A23C' : '#67C23A' }">¥{{ unpaid.toFixed(2) }}</strong>
    </div>

    <div v-if="customerBalance !== undefined" class="balance-info">
      会员余额：¥{{ customerBalance.toFixed(2) }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

interface Payment {
  method: string
  amount: number
}

const props = defineProps<{
  modelValue: Payment[]
  amount: number
  customerBalance?: number
}>()
const emit = defineEmits<{ 'update:modelValue': [value: Payment[]] }>()

const payments = ref<Payment[]>([...props.modelValue])

const totalPaid = computed(() => payments.value.reduce((s, p) => s + (p.amount || 0), 0))
const unpaid = computed(() => Math.max(0, props.amount - totalPaid.value))

const changeInfo = computed(() => {
  const overpaid = totalPaid.value - props.amount
  return { show: overpaid > 0, amount: overpaid }
})

watch(payments, (val) => { emit('update:modelValue', [...val]) }, { deep: true })

function addPayment() { payments.value.push({ method: 'Cash', amount: unpaid.value || 0 }) }
function removePayment(index: number) { payments.value.splice(index, 1) }
</script>

<style scoped>
.payment-form { display: flex; flex-direction: column; gap: 10px; }
.payment-header { margin-bottom: 4px; }
.payable-label { font-size: 16px; color: #606266; }
.payable-amount { font-size: 24px; font-weight: 700; color: #E6A23C; }
.payment-row { display: flex; align-items: center; gap: 10px; }
.change-info { padding: 8px 12px; background: #f0f9eb; border-radius: 4px; font-size: 14px; color: #67C23A; }
.balance-info { font-size: 13px; color: #909399; }
</style>
