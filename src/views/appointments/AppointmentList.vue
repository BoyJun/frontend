<template>
  <div class="page-container">
    <div class="page-toolbar">
      <h3>预约管理</h3>
      <div class="toolbar-right">
        <el-date-picker v-model="filterDate" value-format="YYYY-MM-DD" placeholder="筛选日期" style="width:160px" @change="loadData" />
        <el-button type="primary" style="margin-left:12px" @click="openDialog()">新建预约</el-button>
      </div>
    </div>

    <el-table :data="tableData" border stripe v-loading="loading">
      <el-table-column prop="customerName" label="客户" width="100" />
      <el-table-column prop="serviceName" label="服务项目" min-width="130" />
      <el-table-column prop="staffName" label="美容师" width="90" />
      <el-table-column prop="appointDate" label="日期" width="110" />
      <el-table-column label="时间" width="130">
        <template #default="{ row }">{{ row.appointTime }} - {{ row.endTime }}</template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="statusTag(row.status)" size="small">{{ statusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="remark" label="备注" width="120" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button v-if="row.status==='Pending'" link type="success" size="small" @click="updateStatus(row, 'Arrived')">到店</el-button>
          <el-button v-if="row.status==='Pending'" link type="warning" size="small" @click="updateStatus(row, 'Cancelled')">取消</el-button>
          <el-button v-if="row.status==='Arrived'" link type="primary" size="small" @click="goCreateOrder(row)">开单</el-button>
          <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 新建预约弹窗 -->
    <el-dialog v-model="dialogVisible" title="新建预约" width="500px" :close-on-click-modal="false">
      <el-form ref="formRef" :model="form" label-width="80px">
        <el-form-item label="客户">
          <el-select v-model="form.customerId" filterable placeholder="搜索客户" style="width:100%">
            <el-option v-for="c in customers" :key="c.id" :label="`${c.name} (${c.phone||'无手机号'})`" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="服务项目">
          <el-select v-model="form.serviceId" filterable placeholder="选择服务" style="width:100%" @change="onServiceChange">
            <el-option v-for="s in services" :key="s.id" :label="`${s.name} (${s.duration}分钟 ¥${s.price})`" :value="s.id" :disabled="!s.isActive" />
          </el-select>
        </el-form-item>
        <el-form-item label="美容师">
          <el-select v-model="form.staffId" filterable placeholder="选择美容师" style="width:100%">
            <el-option v-for="u in staff" :key="u.id" :label="u.realName" :value="u.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="预约日期">
          <el-date-picker v-model="form.appointDate" value-format="YYYY-MM-DD" style="width:100%" />
        </el-form-item>
        <el-form-item label="预约时间">
          <el-time-picker v-model="form.appointTime" value-format="HH:mm" format="HH:mm" style="width:100%" />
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
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as appointmentsApi from '@/api/appointments'
import * as customersApi from '@/api/customers'
import * as servicesApi from '@/api/services'
import * as usersApi from '@/api/users'

const router = useRouter()
const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const tableData = ref<any[]>([])
const filterDate = ref(new Date().toISOString().slice(0, 10))
const customers = ref<any[]>([])
const services = ref<any[]>([])
const staff = ref<any[]>([])

const form = reactive({
  customerId: null as number | null,
  serviceId: null as number | null,
  staffId: null as number | null,
  appointDate: new Date().toISOString().slice(0, 10),
  appointTime: '10:00',
  remark: ''
})

function statusTag(s: string) { const m: Record<string, string> = { Pending: 'warning', Arrived: 'success', Cancelled: 'info' }; return m[s] || 'info' }
function statusText(s: string) { const m: Record<string, string> = { Pending: '待确认', Arrived: '已到店', Cancelled: '已取消' }; return m[s] || s }

async function loadData() {
  loading.value = true
  try { const res = await appointmentsApi.getList({ date: filterDate.value || undefined }); tableData.value = res.data || [] } catch { tableData.value = [] }
  finally { loading.value = false }
}

async function loadOptions() {
  try {
    const [cr, sr, ur] = await Promise.all([customersApi.getList({ page: 1, pageSize: 100 }), servicesApi.getList(), usersApi.getList()])
    customers.value = cr.data?.items || cr.data || []
    services.value = sr.data || []
    staff.value = ur.data?.items || ur.data || []
  } catch { /* */ }
}

function openDialog() {
  form.customerId = null; form.serviceId = null; form.staffId = null
  form.appointDate = filterDate.value || new Date().toISOString().slice(0, 10)
  form.appointTime = '10:00'; form.remark = ''
  dialogVisible.value = true
}

function onServiceChange() { /* placeholder */ }

async function handleSubmit() {
  if (!form.customerId || !form.serviceId || !form.staffId) { ElMessage.warning('请填写所有必填项'); return }
  submitLoading.value = true
  try { await appointmentsApi.create({ ...form }); ElMessage.success('预约创建成功'); dialogVisible.value = false; await loadData() } catch { /* */ }
  finally { submitLoading.value = false }
}

async function updateStatus(row: any, status: string) {
  try { await appointmentsApi.updateStatus(row.id, status); row.status = status; ElMessage.success('状态已更新') } catch { /* */ }
}

function goCreateOrder(row: any) {
  router.push(`/orders/create?customerId=${row.customerId}`)
}

async function handleDelete(row: any) {
  await ElMessageBox.confirm('确定删除该预约？', '确认', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
  try { await appointmentsApi.remove(row.id); ElMessage.success('删除成功'); await loadData() } catch { /* */ }
}

onMounted(async () => { await loadOptions(); await loadData() })
</script>

<style scoped>
.page-container { padding: 24px; }
.page-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.page-toolbar h3 { margin: 0; font-size: 17px; }
.toolbar-right { display: flex; align-items: center; }
</style>
