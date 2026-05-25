<template>
  <div class="pie-chart-wrap">
    <div class="pie-chart">
      <svg viewBox="0 0 200 200" width="200" height="200">
        <circle cx="100" cy="100" r="80" fill="none" stroke="#e5e7eb" stroke-width="30" />
        <template v-for="(seg, i) in segments" :key="i">
          <circle
            cx="100" cy="100" r="80"
            fill="none"
            :stroke="seg.color"
            stroke-width="30"
            :stroke-dasharray="`${seg.percent * 502.65 / 100} 502.65`"
            :stroke-dashoffset="strokeOffsets[i]"
            :transform="`rotate(-90 100 100)`"
            stroke-linecap="butt"
          />
        </template>
      </svg>
      <div class="pie-center">总计<br/><strong>¥{{ (total).toFixed(0) }}</strong></div>
    </div>
    <div class="legend">
      <div v-for="seg in segments" :key="seg.name" class="legend-item">
        <span class="legend-dot" :style="{ backgroundColor: seg.color }"></span>
        <span class="legend-name">{{ seg.name }}</span>
        <span class="legend-value">¥{{ (seg.value).toFixed(2) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ data: { name: string; value: number }[] }>()

const colors = ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272', '#fc8452']
const methodNames: Record<string, string> = {
  Cash: '现金', WeChat: '微信', Alipay: '支付宝', BankCard: '银行卡', MemberBalance: '会员余额'
}

const total = computed(() => props.data.reduce((s, d) => s + d.value, 0))

const segments = computed(() =>
  props.data.map((d, i) => ({
    name: methodNames[d.name] || d.name,
    value: d.value,
    color: colors[i % colors.length],
    percent: total.value > 0 ? (d.value / total.value) * 100 : 0
  }))
)

const strokeOffsets = computed(() => {
  let offset = 0
  const offsets: number[] = []
  segments.value.forEach(seg => {
    offsets.push(-offset * 502.65 / 100)
    offset += seg.percent
  })
  return offsets
})
</script>

<style scoped>
.pie-chart-wrap { display: flex; align-items: center; gap: 24px; flex-wrap: wrap; }
.pie-chart { position: relative; flex-shrink: 0; }
.pie-center {
  position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
  text-align: center; font-size: 13px; color: #909399; line-height: 1.5;
}
.pie-center strong { font-size: 18px; color: #303133; display: block; }
.legend { display: flex; flex-direction: column; gap: 8px; }
.legend-item { display: flex; align-items: center; gap: 8px; font-size: 13px; }
.legend-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
.legend-value { margin-left: auto; font-weight: 500; color: #303133; }
</style>
