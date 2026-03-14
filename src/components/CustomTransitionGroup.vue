<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  name: {
    type: String,
    default: 'transition'
  },
  tag: {
    type: String,
    default: 'span'
  }
})

// 为每个使用此组件的实例创建唯一的样式ID，避免冲突
const styleId = ref(`custom-transition-${Math.random().toString(36).substr(2, 9)}`)

// 动态注入CSS样式
onMounted(() => {
  const style = document.createElement('style')
  style.id = styleId.value
  style.textContent = `
    /* 为当前name创建对应的过渡样式 */
    .${props.name}-enter-active,
    .${props.name}-leave-active {
      transition: all 0.3s ease;
    }
    
    .${props.name}-enter-from {
      opacity: 0;
      transform: translateY(20px);
    }
    
    .${props.name}-leave-to {
      opacity: 0;
      transform: translateY(-20px);
    }
    
    .${props.name}-move {
      transition: transform 0.3s ease;
    }
  `
  document.head.appendChild(style)
})

// 组件卸载时移除动态样式
onUnmounted(() => {
  const styleElement = document.getElementById(styleId.value)
  if (styleElement) {
    document.head.removeChild(styleElement)
  }
})
</script>

<template>
  <transition-group
    :name="name"
    :tag="tag"
  >
    <slot></slot>
  </transition-group>
</template>