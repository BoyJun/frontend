<template>
  <div class="discount-input">
    <el-radio-group v-model="discountType" size="small">
      <el-radio-button label="amount">金额折扣</el-radio-button>
      <el-radio-button label="percent">百分比折扣</el-radio-button>
    </el-radio-group>
    <el-input-number
      v-if="discountType === 'amount'"
      :model-value="modelValue"
      :min="0"
      :max="maxAmount"
      :precision="2"
      placeholder="折扣金额"
      style="width:180px; margin-left:12px"
      @update:model-value="$emit('update:modelValue', $event ?? 0)"
    />
    <el-input-number
      v-else
      :model-value="percentValue"
      :min="0"
      :max="100"
      :precision="0"
      placeholder="折扣百分比"
      style="width:140px; margin-left:12px"
      @update:model-value="handlePercent"
    >
      <template #suffix>%</template>
    </el-input-number>
    <span v-if="discountType === 'percent' && originalAmount > 0" class="discount-info">
      = ¥{{ ((originalAmount * percentValue / 100) || 0).toFixed(2) }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  modelValue: number
  originalAmount: number
}>()
const emit = defineEmits<{ 'update:modelValue': [value: number] }>()

const discountType = ref<'amount' | 'percent'>('amount')
const percentValue = ref(0)
const maxAmount = props.originalAmount

function handlePercent(val: number | null) {
  percentValue.value = val ?? 0
  emit('update:modelValue', Math.round(((props.originalAmount * (val ?? 0) / 100) * 100)) / 100)
}
</script>

<style scoped>
.discount-input { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.discount-info { font-size: 13px; color: #909399; }
</style>
