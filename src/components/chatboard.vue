<template>
    <div class="chatboard" :class="{'has-message': hasMessage}">
        <CustomTransitionGroup name="message" tag="div">
            <div v-for="msg in messageList" :key="msg.id" :class="['msg', msg.role]">
                <div :class="['msg-content', msg.role]">
                    {{ msg.content }}
                </div>
                <!-- 在用户消息下方显示文件名，如果存在 -->
                <div v-if="msg.role === 'user' && msg.fileName" class="file-attachment">
                    <span class="file-icon">📄</span>
                    {{ msg.fileName }}
                </div>
            </div>
        </CustomTransitionGroup>
    </div>
</template>

<script setup>
import { defineProps } from 'vue'
import CustomTransitionGroup from './CustomTransitionGroup.vue'

// 从props中解构hasMessage
const { messageList, hasMessage } = defineProps({
    messageList: {
        type: Array,
        default: () => []
    },
    hasMessage: {
        type: Boolean,
        default: false
    }
})

</script>

<style scoped>
.chatboard {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 1200px;
    height: 80%;
    background-color: rgba(255, 255, 255, 0.8);
    padding: 20px;
    border-radius: 10px;
    overflow-y: auto;
    /* 隐藏Firefox滚动条 */
    scrollbar-width: none;
    /* 隐藏IE/Edge滚动条 */
    -ms-overflow-style: none;
    /* 添加过渡效果 */
    transition: all 0.3s ease-in-out;
}
.has-message{
    height: calc(100vh - 200px); /* 增加底部空间，避免与输入框重叠 */
    top: 0;
    transform: translateX(-50%) !important;
}
/* 隐藏Chrome/Safari/Opera滚动条 */
.chatboard::-webkit-scrollbar {
    display: none;
}
.msg.user {
    display: flex;
    justify-content: flex-end;
    text-align: right;
}
.msg-content.user {
    background-color: #edf3fe;
    color: black;
    padding: 10px;
    margin:10px 0;
    border-radius: 10px;
    max-width: 80%;
    word-wrap: break-word;
    overflow-wrap: break-word;
}
.msg.assistant {
    display: flex;
    justify-content: flex-start;
    text-align: left;
}
.msg-content.assistant {
    background-color:transparent;
    color: black;
    padding: 10px;
    margin:10px 0;
    border-radius: 10px;
    max-width: 80%;
    word-wrap: break-word;
    overflow-wrap: break-word;
}
/* 文件附件样式 */
.file-attachment {
    display: inline-flex;
    align-items: center;
    padding: 4px 8px;
    background-color: #f0f0f0;
    border-radius: 4px;
    font-size: 12px;
    color: #666;
    margin-top: 4px;
}

.file-icon {
    margin-right: 4px;
    font-size: 14px;
}

.msg.user {
    flex-direction: column;
    align-items: flex-end;
}

.msg.assistant {
    flex-direction: column;
    align-items: flex-start;
}

.msg.user .file-attachment {
    margin-right: 10px;
}

.msg.assistant .file-attachment {
    margin-left: 10px;
}
</style>