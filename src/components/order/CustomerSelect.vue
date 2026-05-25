<template>
  <div class="customer-select">
    <el-select
      v-model="selectedId"
      filterable
      remote
      :remote-method="searchCustomers"
      :loading="loading"
      placeholder="搜索并选择客户"
      value-key="id"
      style="width: 100%"
      @change="handleChange"
    >
      <el-option
        v-for="item in options"
        :key="item.id"
        :label="`${item.name} (${item.phone || '无手机号'})`"
        :value="item.id"
      />
    </el-select>
    <div v-if="selectedCustomer" class="selected-info">
      <el-tag type="success" size="large">
        {{ selectedCustomer.name }} | 余额: ¥{{ (selectedCustomer.balance ?? 0).toFixed(2) }}
      </el-tag>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import * as customersApi from '@/api/customers'

const props = defineProps<{ modelValue: number | null }>()
const emit = defineEmits<{ 'update:modelValue': [value: number | null] }>()

const selectedId = ref<number | null>(props.modelValue)
const loading = ref(false)
const options = ref<any[]>([])
const selectedCustomer = ref<any>(null)

async function searchCustomers(query: string) {
  if (!query) { options.value = []; return }
  loading.value = true
  try {
    const res = await customersApi.getList({ keyword: query, page: 1, pageSize: 20 })
    options.value = res.data?.items || res.data || []
  } catch { options.value = [] }
  finally { loading.value = false }
}

async function handleChange(id: number | null) {
  emit('update:modelValue', id)
  if (id) {
    try {
      const res = await customersApi.getById(id)
      selectedCustomer.value = res.data
    } catch { selectedCustomer.value = null }
  } else {
    selectedCustomer.value = null
  }
}
</script>

<style scoped>
.customer-select {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>
