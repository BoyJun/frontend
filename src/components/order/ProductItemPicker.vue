<template>
  <div class="product-picker">
    <div class="picker-header">
      <el-select v-model="selectedProductId" filterable placeholder="选择零售产品" style="flex:1" @change="addProduct">
        <el-option
          v-for="p in products"
          :key="p.id"
          :label="`${p.name} (库存:${p.stock}) - ¥${(p.sellPrice ?? 0).toFixed(2)}`"
          :value="p.id"
          :disabled="!p.isActive || p.stock <= 0"
        />
      </el-select>
    </div>

    <el-table :data="items" border size="small" style="width:100%; margin-top:8px">
      <el-table-column prop="itemName" label="产品名称" min-width="120" />
      <el-table-column label="数量" width="80">
        <template #default="{ row }">
          <el-input-number v-model="row.quantity" :min="1" size="small" controls-position="right" style="width:70px" />
        </template>
      </el-table-column>
      <el-table-column label="售价" width="100">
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
import { ref, onMounted } from 'vue'
import * as productsApi from '@/api/products'

interface Item {
  itemType: 'Product'
  itemId: number
  itemName: string
  quantity: number
  unitPrice: number
  discount: number
}

const props = defineProps<{ modelValue: Item[] }>()
const emit = defineEmits<{ 'update:modelValue': [value: Item[]] }>()

const products = ref<any[]>([])
const selectedProductId = ref<number | null>(null)
const items = ref<Item[]>([...props.modelValue])

function syncParent() { emit('update:modelValue', [...items.value]) }

function addProduct() {
  if (!selectedProductId.value) return
  const p = products.value.find((x: any) => x.id === selectedProductId.value)
  if (!p) return
  const exists = items.value.find(i => i.itemId === p.id)
  if (exists) { exists.quantity++; syncParent(); selectedProductId.value = null; return }
  items.value.push({ itemType: 'Product', itemId: p.id, itemName: p.name, quantity: 1, unitPrice: p.sellPrice, discount: 0 })
  syncParent()
  selectedProductId.value = null
}

function remove(index: number) { items.value.splice(index, 1); syncParent() }

onMounted(async () => {
  try { const res = await productsApi.getList(); products.value = res.data || [] } catch { products.value = [] }
})
</script>
