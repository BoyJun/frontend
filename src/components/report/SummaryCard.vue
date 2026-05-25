<template>
  <el-card shadow="hover" class="summary-card">
    <div class="card-inner">
      <div class="card-icon" :style="{ backgroundColor: bgColor }">
        <el-icon :size="28" :color="iconColor"><component :is="icon" /></el-icon>
      </div>
      <div class="card-info">
        <div class="card-label">{{ label }}</div>
        <div :class="['card-value', valueClass]">{{ formattedValue }}</div>
        <div v-if="sub" class="card-sub">{{ sub }}</div>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  label: string
  value: number | string
  prefix?: string
  sub?: string
  valueClass?: string
  icon: any
  iconColor?: string
  bgColor?: string
}>()

const formattedValue = computed(() => {
  if (typeof props.value === 'number') {
    return `${props.prefix || ''}${props.value.toFixed(2)}`
  }
  return props.value
})
</script>

<style scoped>
.summary-card { border-radius: 8px; }
.card-inner { display: flex; align-items: center; gap: 16px; padding: 4px 0; }
.card-icon {
  width: 56px; height: 56px; border-radius: 12px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.card-label { font-size: 14px; color: #909399; margin-bottom: 4px; }
.card-value { font-size: 26px; font-weight: 700; color: #303133; }
.card-sub { font-size: 12px; color: #909399; margin-top: 2px; }
.positive { color: #67C23A; }
.negative { color: #F56C6C; }
</style>
