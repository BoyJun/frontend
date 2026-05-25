<template>
  <transition name="el-fade-in">
    <div v-if="visible" class="loading-overlay">
      <div class="loading-content">
        <el-icon class="loading-icon" :size="36">
          <Loading />
        </el-icon>
        <p class="loading-text">{{ text }}</p>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
/**
 * 加载遮罩组件
 * 用于全局或局部区域的加载状态展示
 */

withDefaults(defineProps<{
  /** 是否显示 */
  visible?: boolean
  /** 加载提示文本 */
  text?: string
}>(), {
  visible: false,
  text: '加载中...'
})
</script>

<style scoped>
.loading-overlay {
  position: absolute;
  inset: 0;
  background-color: rgba(255, 255, 255, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  border-radius: inherit;
}

.loading-content {
  text-align: center;
}

.loading-icon {
  color: #409EFF;
  animation: rotate 2s linear infinite;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.loading-text {
  margin-top: 12px;
  font-size: 14px;
  color: #606266;
}
</style>
