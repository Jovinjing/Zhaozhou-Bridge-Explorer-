# 赵州桥AI讲解后端

基于 **Spring Boot 3 + LangChain4j** 的赵州桥全景图科普AI讲解服务。

## 📋 功能特性

- 🤖 AI智能讲解：点击全景图构件热点，AI自动生成专业讲解
- 💬 多轮对话：支持追问，深入了解构件细节
- 📚 RAG知识增强：内置赵州桥专业知识库，确保讲解准确性
- 🌐 兼容多种大模型：支持 OpenAI、DeepSeek、通义千问等

## 🚀 快速开始

### 1. 环境要求

- JDK 17+
- Maven 3.8+
- 一个兼容 OpenAI 接口的 API Key

### 2. 配置 API Key

编辑 `src/main/resources/application.yml`：

```yaml
ai:
  model:
    base-url: https://api.deepseek.com    # 模型API地址
    api-key: your-api-key-here            # 替换为你的API Key
    model-name: deepseek-chat             # 模型名称
```

或通过环境变量设置：
```bash
export AI_API_KEY=your-api-key-here
```

### 3. 启动服务

```bash
cd ai-guide-backend
mvn spring-boot:run
```

服务启动后访问 http://localhost:8080/api/ai/health 验证。

### 4. API 接口

#### AI讲解

```
POST /api/ai/explain
Content-Type: application/json

请求体：
{
  "componentName": "主拱",          // 构件名称
  "question": "为什么能承受这么重？", // 可选，用户追问
  "sessionId": "xxx"                // 可选，多轮对话会话ID
}

响应：
{
  "success": true,
  "content": "🏛️ 赵州桥的主拱是...",
  "sessionId": "uuid",
  "componentName": "主拱"
}
```

#### 清除会话

```
DELETE /api/ai/session/{sessionId}
```

#### 健康检查

```
GET /api/ai/health
```

## 🔧 支持的模型配置

| 模型 | base-url | model-name |
|------|----------|------------|
| DeepSeek | https://api.deepseek.com | deepseek-chat |
| 通义千问 | https://dashscope.aliyuncs.com/compatible-mode/v1 | qwen-plus |
| OpenAI | https://api.openai.com/v1 | gpt-4o-mini |
| 月之暗面 | https://api.moonshot.cn/v1 | moonshot-v1-8k |

## 📁 项目结构

```
ai-guide-backend/
├── pom.xml
└── src/main/
    ├── resources/
    │   └── application.yml          # 配置文件
    └── java/com/zhaozhoubridge/aiguide/
        ├── AiGuideApplication.java  # 启动类
        ├── config/
        │   ├── AiModelConfig.java   # LangChain4j模型配置
        │   └── CorsConfig.java      # 跨域配置
        ├── controller/
        │   └── AiGuideController.java  # REST接口
        ├── dto/
        │   ├── ExplainRequest.java   # 请求DTO
        │   └── ExplainResponse.java  # 响应DTO
        ├── knowledge/
        │   └── ZhaoZhouBridgeKnowledge.java  # 赵州桥知识库
        └── service/
            └── AiGuideService.java   # AI讲解核心服务
```

## 🏗️ 架构说明

```
微信小程序
    │ wx.request()
    ▼
AiGuideController (REST API)
    │
    ▼
AiGuideService (业务逻辑)
    │
    ├── ZhaoZhouBridgeKnowledge (RAG知识检索)
    │
    └── ChatLanguageModel (LangChain4j → 大模型API)
```

核心流程：
1. 小程序发送构件名称 → Controller 接收请求
2. Service 从知识库检索相关资料（RAG）
3. 构建提示词（系统角色 + 知识上下文 + 用户问题）
4. LangChain4j 调用大模型生成讲解
5. 返回讲解内容，支持多轮对话
