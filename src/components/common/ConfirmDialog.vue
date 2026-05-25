<template>
  <el-dialog
    v-model="visible"
    :title="title"
    :width="width"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    @close="handleCancel"
  >
    <div class="confirm-body">
      <el-icon :size="24" color="#E6A23C" class="confirm-icon">
        <WarningFilled />
      </el-icon>
      <span class="confirm-message">{{ message }}</span>
    </div>

    <template #footer>
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleConfirm">
        {{ confirmText }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

/**
 * 通用确认对话框组件
 * 用于删除、退款等需要二次确认的操作
 */

const props = withDefaults(defineProps<{
  /** 对话框标题 */
  title?: string
  /** 提示消息 */
  message?: string
  /** 确认按钮文本 */
  confirmText?: string
  /** 对话框宽度 */
  width?: string
  /** 是否显示 */
  modelValue?: boolean
  /** 加载状态（外部传入） */
  loading?: boolean
}>(), {
  title: '确认操作',
  message: '确定要执行此操作吗？',
  confirmText: '确定',
  width: '420px',
  modelValue: false,
  loading: false
})

const emit = defineEmits<{
  /** v-model 更新 */
  'update:modelValue': [value: boolean]
  /** 确认事件 */
  confirm: []
  /** 取消事件 */
  cancel: []
}>()

const visible = ref<boolean>(props.modelValue)

watch(() => props.modelValue, (val) => {
  visible.value = val
})

watch(visible, (val) => {
  emit('update:modelValue', val)
})

/** 确认操作 */
function handleConfirm(): void {
  emit('confirm')
}

/** 取消操作 */
function handleCancel(): void {
  visible.value = false
  emit('cancel')
}
</script>

<style scoped>
.confirm-body {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 0;
}

.confirm-icon {
  flex-shrink: 0;
}

.confirm-message {
  font-size: 15px;
  color: #303133;
  line-height: 1.6;
}
</style>
