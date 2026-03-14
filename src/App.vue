<template>
  <LayoutContainer>
    <!-- 侧边栏内容通过插槽传入 -->
    <template #sidebar>
      <SidebarComponent />
    </template>
    
    <!-- 主内容区域通过插槽传入 -->
    <template #content>
      <chatboard :messageList="formattedMessages" :hasMessage="hasMessage"/>
      <Chat :hasMessage="hasMessage"/>
    </template>
  </LayoutContainer>
</template>

<script setup>
import Chat from './components/chat.vue'
import { computed, onMounted } from 'vue'
import chatboard from './components/chatboard.vue'
import { useChatListStore } from './store/chatList'
import LayoutContainer from './components/LayoutContainer.vue'
import SidebarComponent from './components/SidebarComponent.vue'

// 使用pinia store
const chatStore = useChatListStore()

// 在组件挂载后初始化对话
onMounted(() => {
  // 检查是否需要创建新对话
  // 由于store的state在初始化时已经从localStorage加载数据
  // 这里只需要检查是否有有效的会话数据
  if (!chatStore.conversations.length || 
      !chatStore.activeConversationId || 
      !chatStore.conversations.find(conv => conv.id === chatStore.activeConversationId)) {
    // 只有在没有有效会话数据的情况下才创建新对话
    console.log('没有找到有效的会话数据，创建新对话')
    chatStore.createConversation()
  } else {
    console.log('从本地存储加载了会话数据')
  }
})

// 使用计算属性来自动响应消息列表变化
const activeConversation = computed(() => {
  return chatStore.conversations.find(conv => conv.id === chatStore.activeConversationId)
})

const hasMessage = computed(() => {
  return activeConversation.value && activeConversation.value.messages.length > 0
})

// 格式化消息列表，直接使用当前活动会话的消息
const formattedMessages = computed(() => {
  if (!activeConversation.value) return []
  return activeConversation.value.messages.map(msg => ({
    id: msg.id, // 使用store中已有的唯一ID
    role: msg.role,
    content: msg.content,
    fileName: msg.fileName || '' // 包含fileName字段，如果不存在则为空字符串
  }))
})
</script>
<style>
/* 添加一些全局样式确保内容可见 */
body {
  margin: 0;
  padding: 0;
  font-family: Arial, sans-serif;
  overflow: hidden;
}
</style>
