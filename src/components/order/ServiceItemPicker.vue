<template>
  <div class="service-picker">
    <div class="picker-header">
      <el-select v-model="selectedServiceId" filterable placeholder="选择服务项目" style="flex:1" @change="addService">
        <el-option
          v-for="s in services"
          :key="s.id"
          :label="`${s.name} - ¥${(s.price ?? 0).toFixed(2)}`"
          :value="s.id"
          :disabled="!s.isActive"
        />
      </el-select>
    </div>

    <el-table :data="items" border size="small" style="width:100%; margin-top:8px">
      <el-table-column prop="itemName" label="服务名称" min-width="120" />
      <el-table-column label="数量" width="80">
        <template #default="{ row }">
          <el-input-number v-model="row.quantity" :min="1" size="small" controls-position="right" style="width:70px" />
        </template>
      </el-table-column>
      <el-table-column label="单价" width="100">
        <template #default="{ row }">
          <el-input-number v-model="row.unitPrice" :min="0" :precision="2" size="small" style="width:90px" />
        </template>
      </el-table-column>
      <el-table-column label="折扣" width="90">
        <template #default="{ row }">
          <el-input-number v-model="row.discount" :min="0" :precision="2" size="small" style="width:80px" />
        </template>
      </el-table-column>
      <el-table-column label="小计" width="100">
        <template #default="{ row }">¥{{ ((row.quantity * row.unitPrice - row.discount) || 0).toFixed(2) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="60">
        <template #default="{ $index }">
          <el-button link type="danger" size="small" @click="remove($index)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import * as servicesApi from '@/api/services'

interface Item {
  itemType: 'Service'
  itemId: number
  itemName: string
  quantity: number
  unitPrice: number
  discount: number
}

const props = defineProps<{ modelValue: Item[] }>()
const emit = defineEmits<{ 'update:modelValue': [value: Item[]] }>()

const services = ref<any[]>([])
const selectedServiceId = ref<number | null>(null)

const items = ref<Item[]>([...props.modelValue])

function syncParent() {
  emit('update:modelValue', [...items.value])
}

function addService() {
  if (!selectedServiceId.value) return
  const s = services.value.find((x: any) => x.id === selectedServiceId.value)
  if (!s) return
  const exists = items.value.find(i => i.itemId === s.id)
  if (exists) { exists.quantity++; syncParent(); selectedServiceId.value = null; return }
  items.value.push({
    itemType: 'Service',
    itemId: s.id,
    itemName: s.name,
    quantity: 1,
    unitPrice: s.price,
    discount: 0
  })
  syncParent()
  selectedServiceId.value = null
}

function remove(index: number) { items.value.splice(index, 1); syncParent() }

onMounted(async () => {
  try { const res = await servicesApi.getList(); services.value = res.data || [] } catch { services.value = [] }
})
</script>
