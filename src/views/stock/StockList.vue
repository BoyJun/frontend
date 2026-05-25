<template>
  <div class="page-container">
    <div class="page-toolbar">
      <h3>库存管理</h3>
      <div class="toolbar-right">
        <el-button type="warning" plain @click="showLowStock = !showLowStock">
          {{ showLowStock ? '显示全部' : '仅显示低库存' }}
        </el-button>
        <el-button type="primary" style="margin-left: 12px" @click="stockVisible = true">采购入库</el-button>
      </div>
    </div>

    <el-table
      :data="filteredData"
      border stripe v-loading="loading"
      :row-class-name="rowClassName"
      style="width: 100%"
    >
      <el-table-column prop="name" label="产品名称" min-width="140" />
      <el-table-column prop="categoryName" label="分类" width="100" />
      <el-table-column prop="stock" label="当前库存" width="100">
        <template #default="{ row }">
          <span :style="stockStyle(row)">{{ row.stock }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="stockAlert" label="预警线" width="80" />
      <el-table-column prop="costPrice" label="进价" width="100">
        <template #default="{ row }">¥{{ (row.costPrice ?? 0).toFixed(2) }}</template>
      </el-table-column>
      <el-table-column label="库存价值" width="120">
        <template #default="{ row }">¥{{ ((row.stock * row.costPrice) || 0).toFixed(2) }}</template>
      </el-table-column>
      <el-table-column prop="unit" label="单位" width="70" />
      <el-table-column label="操作" width="120">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="viewRecords(row)">变动记录</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 采购入库弹窗 -->
    <el-dialog v-model="stockVisible" title="采购入库" width="480px" :close-on-click-modal="false">
      <el-form ref="stockFormRef" :model="stockForm" label-width="80px">
        <el-form-item label="选择产品">
          <el-select v-model="stockForm.productId" filterable placeholder="搜索产品" style="width:100%">
            <el-option v-for="p in allProducts" :key="p.id" :label="p.name" :value="p.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="入库数量">
          <el-input-number v-model="stockForm.quantity" :min="0.01" :precision="0" style="width:100%" />
        </el-form-item>
        <el-form-item label="进货单价">
          <el-input-number v-model="stockForm.price" :min="0" :precision="2" style="width:100%" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="stockForm.remark" placeholder="选填" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="stockVisible = false">取消</el-button>
        <el-button type="primary" :loading="stockLoading" @click="handleStockIn">确认入库</el-button>
      </template>
    </el-dialog>

    <!-- 库存变动记录弹窗 -->
    <el-dialog v-model="recordsVisible" :title="`${recordProductName} - 库存变动记录`" width="700px">
      <el-table :data="records" border stripe size="small">
        <el-table-column prop="createTime" label="时间" width="160">
          <template #default="{ row }">{{ row.createTime ? new Date(row.createTime).toLocaleString('zh-CN') : '-' }}</template>
        </el-table-column>
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag size="small">{{ typeMap[row.type] || row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="quantity" label="数量" width="80" />
        <el-table-column prop="price" label="单价" width="90">
          <template #default="{ row }">¥{{ (row.price ?? 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="beforeStock" label="变动前库存" width="100" />
        <el-table-column prop="afterStock" label="变动后库存" width="100" />
        <el-table-column prop="remark" label="备注" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import * as stockApi from '@/api/stock'
import * as productsApi from '@/api/products'

const loading = ref(false)
const tableData = ref<any[]>([])
const showLowStock = ref(false)
const allProducts = ref<any[]>([])

const typeMap: Record<string, string> = { StockIn: '入库', ServiceConsume: '服务消耗', Sale: '零售出库', Adjust: '调整' }

const filteredData = computed(() =>
  showLowStock.value ? tableData.value.filter((p: any) => p.stock <= p.stockAlert) : tableData.value
)

function rowClassName({ row }: { row: any }) { return row.stock <= row.stockAlert ? 'warning-row' : '' }
function stockStyle(row: any) {
  return row.stock <= row.stockAlert ? { color: '#E6A23C', fontWeight: 'bold' } : {}
}

async function loadData() {
  loading.value = true
  try { const res = await stockApi.getStockList(); tableData.value = res.data || [] } catch { tableData.value = [] }
  finally { loading.value = false }
}

async function loadProducts() {
  try { const res = await productsApi.getList(); allProducts.value = res.data || [] } catch { allProducts.value = [] }
}

// 采购入库
const stockVisible = ref(false)
const stockLoading = ref(false)
const stockForm = ref({ productId: null as number | null, quantity: 1, price: 0, remark: '' })

async function handleStockIn() {
  if (!stockForm.value.productId || stockForm.value.quantity <= 0) {
    ElMessage.warning('请选择产品并输入数量'); return
  }
  stockLoading.value = true
  try {
    await stockApi.stockIn({ ...stockForm.value })
    ElMessage.success('入库成功')
    stockVisible.value = false
    stockForm.value = { productId: null, quantity: 1, price: 0, remark: '' }
    await loadData()
  } catch { /* */ }
  finally { stockLoading.value = false }
}

// 变动记录
const recordsVisible = ref(false)
const recordProductName = ref('')
const records = ref<any[]>([])
async function viewRecords(row: any) {
  recordProductName.value = row.name
  recordsVisible.value = true
  try {
    const res = await stockApi.getStockRecords(row.id)
    records.value = res.data || []
  } catch { records.value = [] }
}

onMounted(async () => { await loadProducts(); await loadData() })
</script>

<style scoped>
.page-container { padding: 24px; }
.page-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.page-toolbar h3 { margin: 0; font-size: 17px; }
.toolbar-right { display: flex; align-items: center; }
:deep(.warning-row) { background-color: #fef0e6 !important; }
</style>
