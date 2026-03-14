<template>
  <div class="layout-container">
    <!-- 侧边栏 -->
    <div 
      class="sidebar" 
      :class="{ 'sidebar-open': isSidebarOpen }"
    >
      <slot name="sidebar"></slot>
    </div>
    
    <!-- 主内容区域 -->
    <div 
      class="main-content" 
      :class="{ 'content-shifted': isSidebarOpen }"
    >
      <!-- 主内容插槽 -->
      <slot name="content"></slot>
    </div>
    
    <!-- 侧边栏切换按钮 -->
    <button 
      @click="toggleSidebar" 
      class="sidebar-toggle" 
      :class="{ 'toggle-on-sidebar': isSidebarOpen }"
    >
      {{ isSidebarOpen ? '<-' : '->' }}
    </button>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// 侧边栏显示状态
const isSidebarOpen = ref(false)

// 切换侧边栏显示/隐藏
const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value
}
</script>

<style scoped>
.layout-container {
  display: flex;
  height: 100vh;
  width: 100%;
  position: relative;
  overflow: hidden;
}

.sidebar {
  position: fixed;
  left: -300px; /* 侧边栏初始隐藏在屏幕左侧 */
  top: 0;
  width: 300px;
  height: 100vh;
  background: #f8f9fa;
  border-right: 1px solid #dee2e6;
  transition: left 0.3s ease;
  z-index: 10;
  padding: 20px;
  box-sizing: border-box;
}

.sidebar-open {
  left: 0; /* 侧边栏显示时的位置 */
}

.main-content {
  flex: 1;
  height: 100vh;
  transition: transform 0.3s ease;
  padding: 60px 20px 20px; /* 留出顶部空间给切换按钮 */
  box-sizing: border-box;
  overflow-y: auto;
}

.content-shifted {
  transform: translateX(300px); /* 主内容区域向右移动 */
}

.sidebar-toggle {
  position: fixed;
  top: 10px;
  left: 10px;
  z-index: 9999; /* 增加z-index确保置顶显示 */
  padding: 10px 15px;
  background: #e9ecef;
  color: black;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 14px;
  transition: left 0.3s ease;
  box-shadow: 0 2px 5px rgba(0,0,0,0.2); /* 添加阴影增强可见性 */
  outline: none; /* 移除轮廓线 */
  user-select: none; /* 防止文本选择 */
}

.sidebar-toggle:hover {
  background: #dde1e5;
}

.toggle-on-sidebar {
  left: 250px; /* 侧边栏打开时，按钮位于侧边栏右侧靠近边缘的位置 */
  z-index: 9999; /* 确保按钮始终在侧边栏上方 */
}
</style>