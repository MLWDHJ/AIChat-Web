<template>
  <div class="sidebar-content">
    <h2>历史聊天</h2>
    <button @click="createConversation" class="create-btn">
      +
    </button>
    <div class="conversation-list">
      <div 
        v-for="conversation in chatListStore.conversations" 
        :key="conversation.id"
        :class="['conversation-item', { 'active': conversation.id === chatListStore.activeConversationId }]"
        @click="switchConversation(conversation.id)"
      >
        <div class="delete-btn" @click.stop="deleteConversation(conversation.id)">
          <i class="iconfont icon-top"></i>
        </div>
        <div class="conversation-title">{{ conversation.title }}</div>
        <div class="conversation-time">{{ formatTime(conversation.createdAt) }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useChatListStore } from '../store/chatList';
/* 引入iconfront\iconfont.css样式表 */
import '../../iconfront/iconfont.css';

const chatListStore = useChatListStore();

const createConversation = () => {
  chatListStore.createConversation();
};

const switchConversation = (conversationId) => {
  chatListStore.changeActiveConversation(conversationId);
};

const deleteConversation = (conversationId) => {
  chatListStore.deleteConversation(conversationId);
};



// 格式化时间显示
const formatTime = (isoString) => {
  const date = new Date(isoString);
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};
</script>

<style scoped>

.sidebar-content {
  height: 100%;
  position: relative;
}

h2 {
  margin-top: 0;
  color: #333;
  border-bottom: 1px solid #ddd;
  padding-bottom: 10px;
}

.create-btn {
  width: 45px;
  padding: 10px;
  margin: 10px 0;
  position: absolute;
  top: -20px;
  left: 175px;
  background:  #e9ecef;
  box-shadow: 0 2px 5px rgba(0,0,0,0.2);
  color: black;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s ease;
}

.create-btn:hover {
  background: #dde1e5;
}

.conversation-list {
  margin-top: 20px;
}

.conversation-item {
  position:relative;
  padding: 12px 15px;
  margin-bottom: 8px;
  background: #e9ecef;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s ease;
  border-left: 3px solid transparent;
}

.conversation-item:hover {
  background: #dee2e6;
}

.conversation-item.active {
  background: #f8f9fa;
  font-weight: 500;
}

.delete-btn {
  position: absolute;
  top: 5px;
  right: 5px;
  padding: 4px 8px;
  background-color: #e9ecef;
  color: black;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: background-color 0.2s ease;
}

.delete-btn:hover {
  background-color:#dc3545;
  color: white;
}

.conversation-title {
  font-size: 14px;
  color: #333;
  margin-bottom: 4px;
}

.conversation-time {
  font-size: 12px;
  color: #666;
}
</style>