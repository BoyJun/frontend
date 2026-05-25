<template>
  <div class="search-bar">
    <el-input
      v-model="keyword"
      :placeholder="placeholder"
      :clearable="true"
      :style="{ width: inputWidth }"
      @keyup.enter="handleSearch"
      @clear="handleClear"
    >
      <template #prefix>
        <el-icon><Search /></el-icon>
      </template>
    </el-input>
    <el-button type="primary" :icon="Search" @click="handleSearch">
      搜索
    </el-button>
    <slot name="extra" />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

/**
 * 通用搜索栏组件
 * 提供搜索输入框和搜索按钮
 */

const props = withDefaults(defineProps<{
  /** 输入框占位文本 */
  placeholder?: string
  /** 输入框宽度 */
  inputWidth?: string
  /** 外部传入的搜索关键词（用于双向绑定） */
  modelValue?: string
}>(), {
  placeholder: '请输入关键词搜索...',
  inputWidth: '260px',
  modelValue: ''
})

const emit = defineEmits<{
  /** 搜索事件 */
  search: [keyword: string]
  /** v-model 更新事件 */
  'update:modelValue': [value: string]
}>()

const keyword = ref<string>(props.modelValue)

// 外部值变化时同步
watch(() => props.modelValue, (val) => {
  keyword.value = val
})

/** 执行搜索 */
function handleSearch(): void {
  emit('update:modelValue', keyword.value)
  emit('search', keyword.value)
}

/** 清除搜索 */
function handleClear(): void {
  emit('update:modelValue', '')
  emit('search', '')
}
</script>

<style scoped>
.search-bar {
  display: flex;
  align-items: center;
  gap: 10px;
}
</style>
