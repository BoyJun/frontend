<template>
  <div class="page-container">
    <div class="page-toolbar">
      <h3>产品管理</h3>
      <div class="toolbar-right">
        <el-select v-model="filterCategoryId" placeholder="按分类筛选" clearable style="width: 180px" @change="loadData">
          <el-option v-for="cat in categories" :key="cat.id" :label="cat.name" :value="cat.id" />
        </el-select>
        <el-button type="primary" style="margin-left: 12px" @click="openDialog()">新增产品</el-button>
      </div>
    </div>

    <el-table
      :data="tableData"
      border stripe v-loading="loading"
      :row-class-name="rowClassName"
      style="width: 100%"
    >
      <el-table-column prop="name" label="产品名称" min-width="140" />
      <el-table-column prop="categoryName" label="分类" width="100" />
      <el-table-column prop="costPrice" label="进价" width="90">
        <template #default="{ row }">¥{{ (row.costPrice ?? 0).toFixed(2) }}</template>
      </el-table-column>
      <el-table-column prop="sellPrice" label="售价" width="90">
        <template #default="{ row }">¥{{ (row.sellPrice ?? 0).toFixed(2) }}</template>
      </el-table-column>
      <el-table-column prop="stock" label="库存" width="80">
        <template #default="{ row }">
          <span :style="{ color: row.stock <= row.stockAlert ? '#E6A23C' : '', fontWeight: row.stock <= row.stockAlert ? 'bold' : '' }">
            {{ row.stock }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="stockAlert" label="预警线" width="80" />
      <el-table-column prop="unit" label="单位" width="70" />
      <el-table-column prop="isActive" label="状态" width="70">
        <template #default="{ row }">
          <el-tag :type="row.isActive ? 'success' : 'danger'" size="small">
            {{ row.isActive ? '启用' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="openDialog(row)">编辑</el-button>
          <el-switch
            :model-value="row.isActive"
            size="small"
            style="margin: 0 8px; --el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949"
            @change="handleToggle(row)"
          />
          <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑产品' : '新增产品'"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form ref="formRef" :model="form" label-width="100px">
        <el-form-item label="产品名称">
          <el-input v-model="form.name" placeholder="请输入产品名称" />
        </el-form-item>
        <el-form-item label="所属分类">
          <el-select v-model="form.categoryId" placeholder="请选择分类" style="width: 100%">
            <el-option v-for="cat in categories" :key="cat.id" :label="cat.name" :value="cat.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="进货价">
          <el-input-number v-model="form.costPrice" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="零售价">
          <el-input-number v-model="form.sellPrice" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="库存预警线">
          <el-input-number v-model="form.stockAlert" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="单位">
          <el-input v-model="form.unit" placeholder="瓶/盒/支/包" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as productsApi from '@/api/products'
import * as categoriesApi from '@/api/productCategories'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const editId = ref(0)
const tableData = ref<any[]>([])
const categories = ref<any[]>([])
const filterCategoryId = ref<number | null>(null)

const initForm = () => ({
  name: '',
  categoryId: null as number | null,
  costPrice: 0,
  sellPrice: 0,
  stockAlert: 5,
  unit: '瓶'
})
const form = reactive(initForm())

function rowClassName({ row }: { row: any }) {
  return row.stock <= row.stockAlert ? 'warning-row' : ''
}

async function loadCategories() {
  try { const res = await categoriesApi.getList(); categories.value = res.data || [] } catch { categories.value = [] }
}

async function loadData() {
  loading.value = true
  try {
    const params: any = {}
    if (filterCategoryId.value) params.categoryId = filterCategoryId.value
    const res = await productsApi.getList(params)
    tableData.value = Array.isArray(res.data) ? res.data : res.data?.items || []
  } catch { tableData.value = [] }
  finally { loading.value = false }
}

function openDialog(row?: any) {
  if (row) {
    isEdit.value = true; editId.value = row.id
    Object.assign(form, {
      name: row.name, categoryId: row.categoryId,
      costPrice: row.costPrice, sellPrice: row.sellPrice,
      stockAlert: row.stockAlert, unit: row.unit
    })
  } else {
    isEdit.value = false; editId.value = 0
    Object.assign(form, initForm())
  }
  dialogVisible.value = true
}

async function handleSubmit() {
  if (!form.name || !form.categoryId) { ElMessage.warning('请填写产品名称和分类'); return }
  submitLoading.value = true
  try {
    if (isEdit.value) { await productsApi.update(editId.value, { ...form }); ElMessage.success('更新成功') }
    else { await productsApi.create({ ...form }); ElMessage.success('创建成功') }
    dialogVisible.value = false
    await loadData()
  } catch { /* */ }
  finally { submitLoading.value = false }
}

async function handleToggle(row: any) {
  try { await productsApi.toggleActive(row.id); row.isActive = !row.isActive; ElMessage.success(row.isActive ? '已启用' : '已停用') } catch { /* */ }
}

async function handleDelete(row: any) {
  await ElMessageBox.confirm(`确定要删除产品「${row.name}」吗？`, '删除确认', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
  try { await productsApi.remove(row.id); ElMessage.success('删除成功'); await loadData() } catch { /* */ }
}

onMounted(async () => { await loadCategories(); await loadData() })
</script>

<style scoped>
.page-container { padding: 24px; }
.page-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.page-toolbar h3 { margin: 0; font-size: 17px; }
.toolbar-right { display: flex; align-items: center; }
:deep(.warning-row) { background-color: #fef0e6 !important; }
</style>
