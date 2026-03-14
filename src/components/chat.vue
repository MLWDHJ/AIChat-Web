<template>
<!-- 创建一个聊天框 -->
<div class="chat-box" :class="{'has-message': hasMessage}">
    <!-- 一个输入框 -->
    <input type="text" placeholder="请输入" v-model="inputText" @keyup.enter="sendMessage">
    <!-- 文件上传输入 -->
    <input type="file" ref="fileInputRef" @change="handleFileChange" style="display: none" id="file-upload">
    <!-- 显示输入的文本 -->
    <div class="allfunction-item">
        <div class="left-function">
            <!-- 两个椭圆形的按钮 -->
            <div class="function-item">功能一</div>
            <div class="function-item">功能2</div>
        </div>
        <div class="right-function">
            <label for="file-upload" class="function-item">
                <i class="iconfont icon-huixingzhen"></i>
            </label>
            <!-- 显示选中的文件 -->
            <div v-if="selectedFile" class="selected-file">
                {{ selectedFile.name }}
                <button @click="clearSelectedFile">×</button>
            </div>
            <div class="sent" @click="sendMessage" :class="{ 'disabled': isLoading || isnone }" :style="{ cursor: isLoading || isnone ? 'not-allowed' : 'pointer' }" :disabled="isLoading || isnone">
                <i class="iconfont icon-fasong"></i>
            </div>
        </div>
    </div>
</div>
</template>

<script setup>
import { ref, defineProps, watch } from 'vue'
import OpenAI from "openai";
import { useChatListStore } from './../store/chatList';
/* 引入iconfront\iconfont.css样式表 */
import '../../iconfront/iconfont.css';

const openai = new OpenAI({
        baseURL: import.meta.env.VITE_DEEPSEEK_BASE_URL || 'https://api.deepseek.com',
        apiKey: import.meta.env.VITE_DEEPSEEK_API_KEY,
        dangerouslyAllowBrowser: true
});

// 从props中解构hasMessage
const { hasMessage } = defineProps({
    hasMessage: {
        type: Boolean,
        default: false
    }
})

// 使用pinia store
const chatStore = useChatListStore()
const inputText = ref('')
const isLoading = ref(false) // 添加loading状态变量
const isnone = ref(true)
const selectedFile = ref(null)
const fileInputRef = ref(null)
//文件上传函数
function handleFileChange(event) {
  selectedFile.value = event.target.files[0];
}
// 清除选择的文件
function clearSelectedFile() {
  selectedFile.value = null;
  if (fileInputRef.value) {
    fileInputRef.value.value = '';
  }
}

// 读取文件内容为文本
function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => resolve(event.target.result);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}
// 监听输入框内容变化，当为空时设置isLoading为true
watch(inputText, (newValue) => {
    if (!newValue.trim()) {
        isnone.value = true;
    }else{
        isnone.value = false;
    }
}, { immediate: true }); // 立即执行一次，检查初始状态

// 发送消息
    async function sendMessage() {
        // 如果正在加载中或输入框为空，不发送
        if (isLoading.value || isnone.value) {
            return;
        }
        // 设置loading状态为true，禁用按钮
        isLoading.value = true;
        // 保存用户输入的内容
        const userInput = inputText.value;
        const currentConversationId = chatStore.activeConversationId;
        
        // 检查是否有选中的文件
        const hasFile = selectedFile.value !== null;
        const fileName = hasFile ? selectedFile.value.name : '';
        
        // 将用户消息添加到store，包含文件名信息
        const userMessage = { 
            role: "user", 
            content: userInput,
            fileName: fileName // 添加fileName字段存储文件名
        };
        chatStore.addMessage(userMessage);
        
        // 清空输入框
        inputText.value = '';
        
        // 立即清除文件选择，无论API调用是否成功
        const fileToProcess = selectedFile.value;
        clearSelectedFile();
        
        try{
            // 获取当前活动会话
            const activeConversation = chatStore.conversations.find(conv => conv.id === chatStore.activeConversationId);
            if (!activeConversation) {
                throw new Error('没有找到活动会话');
            }
            
            // 获取当前活动会话的消息副本
            const messagesCopy = JSON.parse(JSON.stringify(activeConversation.messages));
            
            // 声明res变量在外部作用域
            let res;
            
            if(fileToProcess){
                // 读取文件内容
                const fileContent = await readFileAsText(fileToProcess);
                
                // 构造包含文件信息的消息
                const fileMessage = {
                    role: "user",
                    content: `[file name]: ${fileName}
[file content begin]
${fileContent}
[file content end]
${userInput}`
                };
                
                // 将文件消息添加到消息列表
                messagesCopy.push(fileMessage);
                
                // 发送包含文件信息的请求
                res = await openai.chat.completions.create({
                    messages: messagesCopy,
                    model: "deepseek-chat",
                    temperature: 0.6  // 官方推荐设置
                });
            }else{
                // 将完整的消息数组发送给API，包含所有对话历史
                res = await openai.chat.completions.create({
                    messages: messagesCopy,
                    model: "deepseek-chat",
                });
            }
        
        // 获取AI回复并添加到store，确保格式一致
        const aiResponse = res.choices[0].message
        const formattedAiMessage = { role: "assistant", content: aiResponse.content }
        const targetConversation = chatStore.conversations.find(
            conv => conv.id === currentConversationId
        );
        if (targetConversation) {
            targetConversation.messages.push(formattedAiMessage);
        }
        
    }catch(error){
        console.error('API调用失败:', error);
        alert('发送失败，请检查控制台错误信息');
        // 如果失败，从当前活动会话的messages数组中移除刚才添加的用户消息
        const activeConversation = chatStore.conversations.find(conv => conv.id === chatStore.activeConversationId);
        if (activeConversation && activeConversation.messages.length > 0) {
            activeConversation.messages.pop();
        }
    }finally{
        // 请求完成后，无论成功失败，都将loading状态设为false，重新启用按钮
        isLoading.value = false;
    }
}
</script>

<style scoped>
.chat-box {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    border: 1px solid #ccc;
    border-radius: 20px;
    width: 1200px;
    /* box-shadow的各项数值代表什么：水平偏移量 垂直偏移量 模糊半径 颜色 */
    box-shadow: 0 0 8px rgba(0, 0, 0, 0.3);
    background-color: #fff;
    /* 添加过渡效果 */
    transition: all 0.3s ease-in-out;
    z-index: 10;
}
.has-message{
    top: auto !important;
    bottom: 20px;
    transform: translateX(-50%) !important;
}

input {
    width: 680px;
    margin: 10px;
    padding: 8px;
    margin-bottom: 10px;
    border: none;
    outline: none;
    cursor: text;
    border-radius: 4px;
    box-sizing: border-box;
    font-size: 16px;
}

.allfunction-item {
    display: flex;
    justify-content: space-between;
    height: 50px;
    margin: 10px;
    margin-top: 20px;
}
.left-function {
    display: flex;
    justify-content: space-evenly;
}
.left-function .function-item {
    width: 100px;
    height: 40px;
    padding: 8px;
    margin-right: 10px;
    border: 1px solid #ddd;
    border-radius: 20px;
    box-sizing: border-box;
}
.left-function .function-item:hover {
    background-color: #f0f0f0;
}
.right-function {
    display: flex;
    justify-content: space-evenly;
}
.right-function .function-item {
    padding: 8px;
    margin-bottom: 10px;
    /* 边框不可见 */
    border: none;
    border-radius: 4px;
    box-sizing: border-box;
    cursor: pointer;
}
.icon-huixingzhen {
    font-size: 20px;
}
.selected-file {
    display: flex;
    align-items: center;
    padding: 8px;
    margin-bottom: 10px;
    margin-right: 10px;
    background-color: #f0f0f0;
    border-radius: 4px;
    box-sizing: border-box;
    font-size: 14px;
}

.selected-file button {
    margin-left: 8px;
    background: none;
    border: none;
    cursor: pointer;
    font-size: 16px;
    color: #666;
}

.selected-file button:hover {
    color: #333;
}
.right-function .sent {
    width: 40px;
    height: 40px;
    text-align: center;
    padding: 8px;
    margin-left: 10px;
    margin-bottom: 10px;
    border: 1px solid #ddd;
    border-radius: 50%;
    box-sizing: border-box;
    cursor: pointer;
}
.right-function .sent:hover:not(.disabled) {
    background-color: #f0f0f0;
}

.right-function .sent.disabled {
    opacity: 0.6;
    background-color: #f5f5f5;
    cursor: not-allowed !important;
}
</style>
