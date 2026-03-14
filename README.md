# AIChat - 智能对话应用

基于 Vue 3 + Vite 构建的 AI 聊天应用，支持多轮对话、文件上传和会话管理功能。

![Vue 3](https://img.shields.io/badge/Vue-3.5.22-4FC08D?logo=vue.js)
![Vite](https://img.shields.io/badge/Vite-7.1.7-646CFF?logo=vite)
![Pinia](https://img.shields.io/badge/Pinia-3.0.4-yellow?logo=vue.js)

## 功能特性

- 智能对话：基于 DeepSeek API 的 AI 对话功能
- 多会话管理：支持创建多个独立对话会话
- 文件上传：支持上传文件并与 AI 讨论文件内容
- 本地存储：会话数据自动保存到本地，刷新不丢失
- 响应式布局：适配不同屏幕尺寸

## 技术栈

- **前端框架**: Vue 3 (Composition API + `<script setup>`)
- **构建工具**: Vite
- **状态管理**: Pinia
- **HTTP 客户端**: Axios
- **AI API**: OpenAI SDK (DeepSeek)
- **图标**: Iconfont

## 项目结构

```
aichat/
├── public/                 # 静态资源
├── src/
│   ├── assets/            # 图片等资源
│   ├── components/        # 组件
│   │   ├── chat.vue           # 聊天输入框组件
│   │   ├── chatboard.vue      # 聊天消息展示组件
│   │   ├── LayoutContainer.vue # 布局容器
│   │   ├── SidebarComponent.vue # 侧边栏组件
│   │   └── CustomTransitionGroup.vue # 自定义过渡组件
│   ├── store/             # Pinia 状态管理
│   │   └── chatList.js    # 聊天会话状态管理
│   ├── App.vue            # 根组件
│   └── main.js            # 入口文件
├── iconfront/             # 图标字体
├── index.html             # HTML 模板
├── vite.config.js         # Vite 配置
└── package.json           # 项目依赖
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发环境运行

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## 使用说明

1. 在输入框中输入消息，按 Enter 或点击发送按钮与 AI 对话
2. 点击左侧边栏的 "+" 按钮创建新会话
3. 点击回形针图标上传文件，AI 会读取并分析文件内容
4. 会话数据会自动保存到浏览器本地存储

## 配置说明

### 环境变量配置

项目使用环境变量来管理敏感信息。请按照以下步骤配置：

1. 复制 `.env.example` 文件为 `.env`：

```bash
cp .env.example .env
```

2. 在 `.env` 文件中填入你的 DeepSeek API Key：

```env
VITE_DEEPSEEK_API_KEY=your-api-key-here
VITE_DEEPSEEK_BASE_URL=https://api.deepseek.com
```

**注意**: 
- `.env` 文件已被添加到 `.gitignore`，不会被提交到 Git
- 不要将真实的 `.env` 文件分享给他人或上传到公开仓库
- 生产环境中建议使用后端代理来调用 API，避免在前端暴露 API Key

## 浏览器支持

- Chrome / Edge (推荐)
- Firefox
- Safari


