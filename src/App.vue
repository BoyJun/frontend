<template>
  <router-view />
</template>

<script setup lang="ts">
// 根组件，仅作为路由视图的容器
</script>

<style>
/* 全局重置，避免默认边距影响布局 */
html, body, #app {
  margin: 0;
  padding: 0;
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}
</style>
