<template>
  <div class="page-container">
    <div class="page-toolbar">
      <h3>日常支出</h3>
      <div class="toolbar-right">
        <el-date-picker v-model="filterDate" value-format="YYYY-MM-DD" placeholder="筛选日期" style="width:160px" @change="loadData" />
        <el-button type="primary" style="margin-left:12px" @click="openDialog()">录入支出</el-button>
      </div>
    </div>

    <el-table :data="tableData" border stripe v-loading="loading">
      <el-table-column prop="categoryName" label="分类" width="100" />
      <el-table-column prop="amount" label="金额" width="120">
        <template #default="{ row }">¥{{ (row.amount??0).toFixed(2) }}</template>
      </el-table-column>
      <el-table-column prop="remark" label="备注" min-width="150" />
      <el-table-column prop="expenseDate" label="日期" width="110" />
      <el-table-column prop="createTime" label="录入时间" width="160" />
      <el-table-column label="操作" width="80">
        <template #default="{ row }">
          <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 录入弹窗 -->
    <el-dialog v-model="dialogVisible" title="录入支出" width="450px" :close-on-click-modal="false">
      <el-form ref="formRef" :model="form" label-width="80px">
        <el-form-item label="支出分类">
          <el-select v-model="form.expenseCategoryId" style="width:100%" placeholder="选择分类">
            <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="金额">
          <el-input-number v-model="form.amount" :min="0.01" :precision="2" style="width:100%" />
        </el-form-item>
        <el-form-item label="日期">
          <el-date-picker v-model="form.expenseDate" value-format="YYYY-MM-DD" style="width:100%" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" placeholder="选填" />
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
import * as expensesApi from '@/api/expenses'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const tableData = ref<any[]>([])
const categories = ref<any[]>([])
const filterDate = ref(new Date().toISOString().slice(0, 10))

const form = reactive({
  expenseCategoryId: null as number | null,
  amount: 0,
  expenseDate: new Date().toISOString().slice(0, 10),
  remark: ''
})

async function loadCategories() {
  try { const res = await expensesApi.getCategories(); categories.value = res.data || [] } catch { /* */ }
}
async function loadData() {
  loading.value = true
  try { const res = await expensesApi.getList(filterDate.value || undefined); tableData.value = res.data || [] } catch { tableData.value = [] }
  finally { loading.value = false }
}

function openDialog() {
  form.expenseCategoryId = categories.value[0]?.id ?? null
  form.amount = 0
  form.remark = ''
  form.expenseDate = filterDate.value || new Date().toISOString().slice(0, 10)
  dialogVisible.value = true
}

async function handleSubmit() {
  if (!form.expenseCategoryId || form.amount <= 0) { ElMessage.warning('请选择分类并输入金额'); return }
  submitLoading.value = true
  try {
    await expensesApi.create({
      expenseCategoryId: form.expenseCategoryId,
      amount: form.amount,
      remark: form.remark,
      expenseDate: form.expenseDate
    })
    ElMessage.success('录入成功')
    dialogVisible.value = false
    await loadData()
  } catch { /* */ }
  finally { submitLoading.value = false }
}

async function handleDelete(row: any) {
  await ElMessageBox.confirm('确定删除该支出记录？', '确认', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
  try { await expensesApi.remove(row.id); ElMessage.success('删除成功'); await loadData() } catch { /* */ }
}

onMounted(async () => { await loadCategories(); await loadData() })
</script>

<style scoped>
.page-container { padding: 24px; }
.page-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.page-toolbar h3 { margin: 0; font-size: 17px; }
.toolbar-right { display: flex; align-items: center; }
</style>
