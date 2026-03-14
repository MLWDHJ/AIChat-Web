import { defineStore } from 'pinia'
import {nanoid} from 'nanoid'

// localStorage的键名
const STORAGE_KEY = 'ai_chat_data'

// 简单的防抖函数
function debounce(fn, delay) {
    let timeoutId;
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn.apply(this, args), delay);
    };
}

// 从localStorage加载数据
function loadFromStorage() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        if (data) {
            // 验证数据结构完整性
            const parsedData = JSON.parse(data);
            if (parsedData && Array.isArray(parsedData.conversations) && typeof parsedData.activeConversationId === 'string') {
                return parsedData;
            }
            console.warn('本地存储数据结构不完整');
        }
        return null;
    } catch (error) {
        console.error('从本地存储加载数据失败:', error);
        return null;
    }
}

// 保存数据到localStorage - 增强版
function saveToStorage(data) {
    try {
        // 再次验证数据结构
        if (!data || !Array.isArray(data.conversations) || typeof data.activeConversationId !== 'string') {
            throw new Error('保存的数据结构无效');
        }
        
        // 序列化数据
        const serializedData = JSON.stringify(data);
        
        // 执行保存操作
        localStorage.setItem(STORAGE_KEY, serializedData);
        
        // 立即验证保存结果
        const savedData = localStorage.getItem(STORAGE_KEY);
        if (savedData) {
            const parsedSavedData = JSON.parse(savedData);
            // 验证关键数据是否一致
            if (parsedSavedData.conversations.length === data.conversations.length) {
                return true;
            } else {
                console.warn('数据保存验证失败：对话数量不一致');
                return false;
            }
        } else {
            console.warn('数据保存验证失败：未找到保存的数据');
            return false;
        }
    } catch (error) {
        console.error('保存数据到本地存储失败:', error);
        return false;
    }
}

// 创建防抖版本的保存函数，避免频繁保存
const debouncedSave = debounce((data) => {
    saveToStorage(data);
}, 100);

// 带有重试机制的保存函数
function saveWithRetry(data, maxRetries = 3) {
    let retries = 0;
    let success = false;
    
    while (!success && retries < maxRetries) {
        console.log(`尝试保存数据 (尝试 ${retries + 1}/${maxRetries})`);
        success = saveToStorage(data);
        if (!success) {
            retries++;
            // 如果失败，短暂延迟后重试
            if (retries < maxRetries) {
                console.log(`保存失败，${retries * 100}ms 后重试...`);
                // 使用同步延迟（实际生产环境中可能需要更好的异步处理）
                const start = Date.now();
                while (Date.now() - start < retries * 100) {}
            }
        }
    }
    
    if (success) {
        console.log(`数据保存成功，共尝试 ${retries + 1} 次`);
    } else {
        console.error(`数据保存失败，已尝试最大次数 ${maxRetries}`);
    }
    
    return success;
}

export const useChatListStore = defineStore('chatList', {
    state: () => {
        // 尝试从localStorage加载数据
        const savedData = loadFromStorage();
        if (savedData) {
            return savedData;
        }
        // 如果没有保存的数据，返回初始状态
        return {
            conversations: [],
            activeConversationId: ''
        };
    },
    actions: {
        addMessage(message) {
            // 为消息添加持久化的唯一ID
            const messageWithId = {
                ...message,
                id: nanoid()
            };
            const activeConversation = this.conversations.find(conv => conv.id === this.activeConversationId);
            if (activeConversation) {
                activeConversation.messages.push(messageWithId);
                // 添加消息后保存到本地存储
                this.saveData();
            }
        },
        createConversation() {
            const conversation = {
                id: nanoid(),
                title: new Date().toISOString(),
                createdAt: new Date().toISOString(),
                messages: []
            };
            this.conversations.push(conversation);
            this.activeConversationId = conversation.id;
            // 创建对话后保存到本地存储
            this.saveData();
        },
        changeActiveConversation(conversationId) {
            this.activeConversationId = conversationId;
            // 切换活动对话后使用防抖保存，避免频繁切换时多次保存
            const dataToSave = {
                conversations: [...this.conversations],
                activeConversationId: this.activeConversationId
            };
            debouncedSave(dataToSave);
        },
        deleteConversation(conversationId) {
            try {
                console.log('开始删除对话，ID:', conversationId);
                // 在内存中执行删除操作
                const conversationIndex = this.conversations.findIndex(conv => conv.id === conversationId);
                if (conversationIndex === -1) {
                    console.warn('未找到要删除的对话:', conversationId);
                    return;
                }
                
                // 先在内存中删除
                this.conversations.splice(conversationIndex, 1);
                console.log('删除后对话数量:', this.conversations.length);
                
                // 更新活动会话ID
                if (this.activeConversationId === conversationId) {
                    this.activeConversationId = this.conversations.length > 0 ? this.conversations[0].id : '';
                    console.log('已重置活动会话ID:', this.activeConversationId);
                }
                
                // 创建数据快照用于保存
                const dataToSave = JSON.parse(JSON.stringify({
                    conversations: this.conversations,
                    activeConversationId: this.activeConversationId
                }));
                
                // 使用带有重试机制的保存函数
                const saveSuccess = saveWithRetry(dataToSave);
                
                if (saveSuccess) {
                    console.log('删除操作完成并成功保存到本地存储');
                } else {
                    console.error('删除操作完成，但保存到本地存储失败');
                    // 可以在这里添加额外的错误处理，比如提示用户
                }
                
            } catch (error) {
                console.error('删除对话过程中发生错误:', error);
                // 即使出错也要尝试保存当前状态
                try {
                    this.saveData();
                } catch (saveError) {
                    console.error('错误后保存操作也失败:', saveError);
                }
            }
        },
        // 保存数据到本地存储的方法
        saveData() {
            try {
                console.log('开始保存数据到本地存储，对话数量:', this.conversations.length);
                
                // 深拷贝数据以避免引用问题
                const dataToSave = JSON.parse(JSON.stringify({
                    conversations: this.conversations,
                    activeConversationId: this.activeConversationId
                }));
                
                // 使用重试机制进行保存
                saveWithRetry(dataToSave);
                
            } catch (error) {
                console.error('保存数据过程中发生错误:', error);
            }
        }
    }
})