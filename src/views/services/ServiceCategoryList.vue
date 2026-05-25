<template>
  <div class="page-container">
    <div class="page-toolbar">
      <h3>服务分类管理</h3>
      <el-button type="primary" @click="openDialog()">新增分类</el-button>
    </div>

    <el-table :data="tableData" border stripe v-loading="loading" style="width: 100%">
      <el-table-column prop="name" label="分类名称" min-width="200" />
      <el-table-column prop="sort" label="排序" width="80" />
      <el-table-column prop="isActive" label="状态" width="80">
        <template #default="{ row }">
          <el-tag :type="row.isActive ? 'success' : 'danger'" size="small">
            {{ row.isActive ? '启用' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="openDialog(row)">编辑</el-button>
          <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑分类' : '新增分类'"
      width="400px"
      :close-on-click-modal="false"
    >
      <el-form ref="formRef" :model="form" label-width="80px">
        <el-form-item label="分类名称">
          <el-input v-model="form.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="0" />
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
import * as api from '@/api/serviceCategories'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const editId = ref(0)
const tableData = ref<any[]>([])
const form = reactive({ name: '', sort: 0 })

async function loadData() {
  loading.value = true
  try {
    const res = await api.getList()
    tableData.value = res.data || []
  } catch { tableData.value = [] }
  finally { loading.value = false }
}

function openDialog(row?: any) {
  if (row) { isEdit.value = true; editId.value = row.id; form.name = row.name; form.sort = row.sort }
  else { isEdit.value = false; editId.value = 0; form.name = ''; form.sort = 0 }
  dialogVisible.value = true
}

async function handleSubmit() {
  submitLoading.value = true
  try {
    if (isEdit.value) { await api.update(editId.value, { ...form }); ElMessage.success('更新成功') }
    else { await api.create({ ...form }); ElMessage.success('创建成功') }
    dialogVisible.value = false
    await loadData()
  } catch { /* 错误已处理 */ }
  finally { submitLoading.value = false }
}

async function handleDelete(row: any) {
  await ElMessageBox.confirm(`确定要删除分类「${row.name}」吗？`, '删除确认', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
  try { await api.remove(row.id); ElMessage.success('删除成功'); await loadData() } catch { /* */ }
}

onMounted(loadData)
</script>

<style scoped>
.page-container { padding: 24px; }
.page-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.page-toolbar h3 { margin: 0; font-size: 17px; }
</style>
