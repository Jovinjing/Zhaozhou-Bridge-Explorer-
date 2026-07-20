# 赵州桥 AI 讲解 Agent 升级 — 技术设计文档

> 版本：v1.2  
> 日期：2026-07-20  
> 作者：雅 (Ya) — AI 软件工程师搭档  
> 用途：提交 `/grill-me` 审查  
> 变更：v1.2 采纳 grill-me 审查意见 — 修正 queryProducts API 解析（`ApiResponse<Page<Product>>`）+ 移除错误的 `@ToolMemoryId`；SSE 模拟流式改为一次性推送以规避 15-25s 空白等待；补充 Embedding 依赖验证提示；新增 RestTemplate Bean 定义；关闭未使用的 StreamingAgent Bean；修正中文 Token 计数偏差  

---

## 目录

1. [项目背景](#1-项目背景)
2. [目标与范围](#2-目标与范围)
3. [现有系统分析](#3-现有系统分析)
4. [总体架构设计](#4-总体架构设计)
5. [详细设计：后端 Agent 系统](#5-详细设计后端-agent-系统)
6. [详细设计：知识库 RAG](#6-详细设计知识库-rag)
7. [详细设计：SSE 流式接口](#7-详细设计-sse-流式接口)
8. [详细设计：H5 全景前端](#8-详细设计-h5-全景前端)
9. [记忆架构设计](#9-记忆架构设计)
10. [API 接口定义](#10-api-接口定义)
11. [数据模型](#11-数据模型)
12. [部署方案](#12-部署方案)
13. [实施计划](#13-实施计划)
14. [开放问题与备选方案](#14-开放问题与备选方案)

---

## 1. 项目背景

赵州桥科普微信小程序（以下简称"本项目"）是一个结合 AI 大模型提供沉浸式文物科普体验的综合性小程序。核心功能包括全景图展示与 AI 讲解、文创商品浏览购买、预约打卡、门票购买等。

当前 AI 讲解功能使用 LangChain4j 实现了基于硬编码知识库的问答对话，但在**架构的可扩展性**、**交互形式的丰富度**、**工具调用能力**方面存在明显不足。本次升级目标是将 AI 讲解从"固定知识问答"升级为"智能 Agent 导游"，同时配套建设 H5 网页端展示，用于向潜在雇主（vibe coding / 全栈实习生岗位）展示项目技术能力。

## 2. 目标与范围

### 2.1 核心目标

1. **架构升级**：将硬编码知识库替换为向量检索（RAG），支持知识动态更新
2. **能力扩展**：Agent 通过工具调用整合科普讲解 + 文创推荐 + 路线规划三大能力
3. **体验提升**：引入 SSE 流式响应，实现打字机效果
4. **多端覆盖**：新建 H5 网页端（React + Three.js），与小程序共享后端
5. **可展示性**：部署后一个 URL 即可体验全部功能，零安装门槛

### 2.2 非目标（本次不涉及）

- Docker 容器化部署
- 高并发 / 性能压测
- 用户鉴权与权限管理
- 小程序端 SSE 改造
- 路线规划接入真实地图 API（预留接口但暂不实现）
- 单元测试 / 集成测试套件

### 2.3 技术选型依据

| 维度 | 选择 | 理由 |
|------|------|------|
| Java AI 框架 | LangChain4j 1.0.0-beta1 | 项目已引入，Spring Boot 3 原生集成 |
| 向量存储 | InMemoryEmbeddingStore | 零部署、零运维，适合原型与展示阶段 |
| Embedding 模型 | bge-small-zh | 本地运行，无外部 API 依赖，中文效果好 |
| H5 框架 | React 18 + Vite | 招聘市场需求导向；全景通过 react-three-fiber 实现 |
| 3D 引擎 | Three.js + @react-three/fiber | 可在全景图指定位置绑定交互热点 |
| 流式传输 | SSE (Server-Sent Events) | 实现简单，浏览器原生支持，无需 WebSocket |
| H5 部署 | Vercel | 免费，自动 HTTPS，Git 集成一键部署 |
| 后端暴露 | ngrok 内网穿透 | 项目已有现成隧道，零成本 |

## 3. 现有系统分析

### 3.1 后端架构现状

项目采用 Spring Cloud 微服务架构，共 8 个模块：

```
eureka-server (:7000)  注册中心
  └── zuul (:8000)     网关（集成限流 + 熔断）
       ├── ai-guide-backend (:8080)   ← 本次改造目标
       ├── cultural-service (:7004)   文创服务（MySQL）
       ├── goods (:7001)              商品/门票（MySQL）
       ├── order (:7002)              订单（MySQL）
       └── user-service (:7005)       用户（MySQL）
```

### 3.2 AI 服务现状

**技术栈**：Spring Boot 3.2.5 + Java 17 + LangChain4j 1.0.0-beta1

**核心流程（当前）**：
```
用户请求 (componentName + question) 
  → 硬编码 match 获取知识文本 (ZhaoZhouBridgeKnowledge.java)
  → 拼装 SystemPrompt + 知识上下文 + 用户问题
  → 调用 ChatLanguageModel.generate() 
  → 返回完整文本
```

**缺陷**：
1. 知识库是 Java 静态字符串，修改需重新编译部署
2. 不支持语义检索，只能精确匹配构件名称
3. 无工具调用能力，无法查询数据库或外部服务
4. 响应非流式，用户需等待完整回答
5. 会话内存存储（重启丢失），无持久化历史

### 3.3 前端现状

**小程序端**：原生微信小程序，AI 面板在 `pages/index/index` 中通过 `wx.request` 调用后端 API，无流式支持，UI 为简单的上下结构。

**全景图**：当前使用 `<web-view>` 嵌入 3d66 网站的 H5 全景图，无法在特定位置绑定交互热点。

## 4. 总体架构设计

### 4.1 系统架构图

```
┌─────────────────────────────────────────────────────────────────────┐
│                       用户访问层                                      │
│  ┌──────────────────────┐    ┌────────────────────────────────────┐  │
│  │ 微信小程序 (原生)      │    │ H5 网页 (React + Vite)             │  │
│  │ - AI 讲解面板          │    │ - Three.js 360° 全景漫游           │  │
│  │ - 保持现有全部功能      │    │ - 3D 热点绑定 (主拱/腹拱/栏板)     │  │
│  │ - 通过 Zuul 网关访问    │    │ - SSE 流式 AI 聊天面板            │  │
│  └──────────┬───────────┘    │ - 工具调用结果卡片                  │  │
│             │                └──────────────────┬─────────────────┘  │
│             │                                   │                    │
│             ▼                                   ▼                    │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                    Zuul 网关 (:8000)                         │    │
│  │  路由: /ai/** → ai-guide-backend (:8080)                    │    │
│  │        /cultural-service/** → cultural-service (:7004)      │    │
│  │        ... (其他微服务路由保持不变)                            │    │
│  └────────────────────────┬────────────────────────────────────┘    │
│                           │                                         │
│                           ▼                                         │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │              ai-guide-backend (:8080) — 改造目标             │    │
│  │                                                              │    │
│  │  ┌──────────────────────────────────────────────────────┐    │    │
│  │  │  Agent Core (LangChain4j AiServices)                 │    │    │
│  │  │                                                      │    │    │
│  │  │  ┌──────────────┐  ┌──────────────────────────────┐  │    │    │
│  │  │  │ System Prompt │  │  Tool Executor               │  │    │    │
│  │  │  │ (角色定义)     │  │  ① searchKnowledge()        │  │    │    │
│  │  │  └──────────────┘  │  ② queryProducts()           │  │    │    │
│  │  │                     │  ③ planRoute()               │  │    │    │
│  │  │  ┌──────────────┐  └──────────────────────────────┘  │    │    │
│  │  │  │ 记忆管理      │                                     │    │    │
│  │  │  │ 工作记忆↔情景  │  ┌──────────────────────────────┐  │    │    │
│  │  │  │ 记忆↔语义记忆  │  │  StreamingChatLanguageModel  │  │    │    │
│  │  │  └──────────────┘  │  (SSE 逐 token 输出)           │  │    │    │
│  │  │                     └──────────────────────────────┘  │    │    │
│  │  └──────────────────────────────────────────────────────┘    │    │
│  │                                                              │    │
│  │  ┌──────────────────────────────────────────────────────┐    │    │
│  │  │  EmbeddingStore (InMemory)                          │    │    │
│  │  │  知识文档 → bge-small-zh → 向量 → 检索              │    │    │
│  │  └──────────────────────────────────────────────────────┘    │    │
│  │                                                              │    │
│  │  ┌──────────────────────────────────────────────────────┐    │    │
│  │  │  Controller 层                                       │    │    │
│  │  │  POST /api/ai/explain     (原有，兼容小程序)           │    │    │
│  │  │  POST /api/ai/agent       (新增，工具调用版)           │    │    │
│  │  │  GET  /api/ai/explain/stream (新增，SSE 流式)         │    │    │
│  │  │  DELETE /api/ai/session/{id} (原有)                   │    │    │
│  │  └──────────────────────────────────────────────────────┘    │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │  现有微服务（不改）                                           │    │
│  │  cultural-service (:7004)  ← queryProducts 工具调用          │    │
│  │   |-- GET /api/cultural/products (分页+分类筛选)              │    │
│  │   |-- GET /api/cultural/products/{id}                       │    │
│  └─────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
```

### 4.2 数据流（一次典型对话）

```
用户: "我想买点赵州桥纪念品"
  │
  ▼
POST /api/ai/agent
  │
  ▼
Agent Core 收到请求
  ├── 1. 加载系统提示词（角色：AI 导游）
  ├── 2. 加载工作记忆（当前对话历史）
  ├── 3. 调用 LLM
  │     └── LLM 判断: "用户想买纪念品 → 需要调用 queryProducts"
  │
  ├── 4. LLM 返回工具调用请求: queryProducts("赵州桥纪念品", 3)
  │     └── Agent 执行工具调用
  │           └── RestTemplate → cultural-service → 返回商品列表
  │
  ├── 5. 将工具结果返回 LLM
  │     └── LLM 生成回答: "为您推荐以下文创产品：\n1. 赵州桥微缩模型 ¥68\n2. ..."
  │
  ├── 6. 通过 SSE 逐 token 推送给前端
  ├── 7. 保存到情景记忆（MySQL）
  └── 8. 更新工作记忆
```

## 5. 详细设计：后端 Agent 系统

### 5.1 Agent 定义

使用 LangChain4j 的 `AiServices` API 定义 Agent：

```java
public interface ZhaoZhouBridgeAgent {
    
    @SystemMessage("""
        你是"赵州桥AI导游"，一位精通中国古代桥梁建筑史的专业讲解员。
        
        【核心职责】
        - 为游客讲解赵州桥的历史、建筑结构、文化价值和科学原理
        - 帮助游客找到合适的文创纪念品
        - 为游客规划前往赵州桥的路线
        
        【行为规则】
        - 讲解风格：专业准确、生动有趣、深入浅出
        - 优先回答赵州桥相关问题，无关问题礼貌引回正题
        - 推荐文创产品时根据用户需求精准匹配，不过度推销
        - 不确定的信息如实告知，不编造内容
        - 每次回答简洁有力，重要数据用【】标注
        
        【工具使用策略】
        - searchKnowledge：用户询问赵州桥的知识时调用
        - queryProducts：用户提到购买、纪念品、文创、礼物时调用
        - planRoute：用户询问怎么去、路线、交通时调用
        - 多个工具可组合使用（例如用户问"去赵州桥买什么纪念品"）
        """)
    
    @Assistant("回答用户的赵州桥相关问题")
    String chat(@MemoryId String sessionId, @UserMessage String userMessage);
}
```

### 5.2 工具定义

#### Tool 1: searchKnowledge — 向量知识检索

```java
@Tool("搜索赵州桥相关知识资料，根据用户的问题找到最相关的桥梁构件信息")
public String searchKnowledge(
        @P("用户关于赵州桥的具体问题，如'主拱为什么能承受这么大重量'") String query) {
    // 1. 将用户问题转为 embedding
    Embedding queryEmbedding = embeddingModel.embed(query).content();
    
    // 2. 在 InMemoryEmbeddingStore 中检索最相关的 3 个文档片段
    List<EmbeddingMatch<TextSegment>> matches = 
        embeddingStore.findRelevant(queryEmbedding, 3, 0.5); // minScore = 0.5
    
    if (matches.isEmpty()) {
        return "未找到相关知识，请尝试换个问法";
    }
    
    // 3. 返回格式化的知识文本
    return matches.stream()
        .map(m -> String.format("【%s】\n%s", 
            m.embedded().metadata().getString("name"),
            m.embedded().text()))
        .collect(Collectors.joining("\n\n---\n\n"));
}
```

#### Tool 2: queryProducts — 文创商品查询

```java
@Tool("查询赵州桥文创商店的商品列表，根据用户偏好推荐合适的文创产品")
public String queryProducts(
        @P("用户的偏好或需求描述，如'便宜的钥匙扣'、'有赵州桥图案的纪念品'、'送朋友的礼物'") 
        String preferences,
        @P("最多返回几个推荐结果，默认3个") 
        int maxResults) {
    
    // 1. 调用 cultural-service API 获取在售商品
    // ⚠️ cultural-service 实际返回结构为 ApiResponse<Page<Product>>，
    //    产品列表位于 data.content[]，而非 data 直接为 List
    String url = "http://localhost:8000/cultural-service/api/cultural/products";
    // 或直连: "http://localhost:7004/api/cultural/products"（服务间调用）
    
    // 使用 ParameterizedTypeReference 解析嵌套泛型
    ResponseEntity<ApiResponse<Page<Product>>> response = restTemplate.exchange(
        url, HttpMethod.GET, null,
        new ParameterizedTypeReference<ApiResponse<Page<Product>>>() {});
    
    List<Product> products = response.getBody().getData().getContent();
    
    // 2. 简单过滤（关键词匹配 preferences）
    // 注：此处不做复杂语义匹配，简单过滤已足够展示能力
    List<Product> filtered = products.stream()
        .filter(p -> matchesPreference(p, preferences))
        .limit(maxResults > 0 ? maxResults : 3)
        .collect(Collectors.toList());
    
    if (filtered.isEmpty()) {
        return "目前没有找到完全匹配的商品，以下是我们全部在售的商品：\n" 
            + formatProducts(products.subList(0, Math.min(3, products.size())));
    }
    
    // 3. 格式化返回
    return "为您找到以下推荐商品：\n" + formatProducts(filtered);
}
```

#### Tool 3: planRoute — 路线规划

```java
@Tool("规划前往赵州桥景区的路线，提供交通方式建议")
public String planRoute(
        @P("出发地点，如'石家庄火车站'、'石家庄正定国际机场'") String from,
        @P("目的地，默认为'赵州桥景区'") String to) {
    
    // 硬编码的赵州桥景区信息 + 常见出发地路线模板
    Map<String, String> routeTemplates = Map.of(
        "石家庄火车站", "石家庄火车站→乘216路公交→南焦客运站→换乘赵县班车→赵州桥景区（约1.5小时）",
        "石家庄正定国际机场", "机场→乘机场大巴→石家庄市区→南焦客运站→赵县班车→赵州桥景区（约2小时）",
        "赵县县城", "赵县县城→乘赵县1路公交→赵州桥景区（约20分钟）"
    );
    
    String route = routeTemplates.entrySet().stream()
        .filter(e -> from.contains(e.getKey()) || e.getKey().contains(from))
        .map(Map.Entry::getValue)
        .findFirst()
        .orElse(String.format(
            "从 %s 出发：建议先到达赵县县城，然后乘坐赵县1路公交或打车前往赵州桥景区（约20分钟车程）",
            from));
    
    return String.format("【从 %s 到 %s 的路线】\n%s\n\n【景区信息】\n- 地址：河北省石家庄市赵县赵州桥景区\n- 开放时间：8:00-18:00\n- 建议游览时长：1-2小时",
        from, to, route);
}
```

### 5.3 Agent 装配

```java
@Configuration
public class AgentConfig {
    
    @Bean
    public ZhaoZhouBridgeAgent zhaoZhouBridgeAgent(
            ChatLanguageModel chatLanguageModel,
            SearchKnowledgeTool searchTool,
            QueryProductsTool queryTool,
            PlanRouteTool routeTool) {
        
        return AiServices.builder(ZhaoZhouBridgeAgent.class)
            .chatLanguageModel(chatLanguageModel)
            .tools(searchTool, queryTool, routeTool)
            .build();
    }
    
    // ⚠️ 当前 SSE 方案使用非流式 Agent + 模拟推送，实际不使用此 Bean
    // 保留备用，未来若需真流式可启用
    // @Bean
    // public StreamingZhaoZhouBridgeAgent streamingZhaoZhouBridgeAgent(
    //         StreamingChatLanguageModel streamingModel,
    //         SearchKnowledgeTool searchTool,
    //         QueryProductsTool queryTool,
    //         PlanRouteTool routeTool) {
    //     
    //     return AiServices.builder(StreamingZhaoZhouBridgeAgent.class)
    //         .streamingChatLanguageModel(streamingModel)
    //         .tools(searchTool, queryTool, routeTool)
    //         .build();
    // }
    
    /**
     * RestTemplate — 供 queryProducts 工具调用 cultural-service API
     * 注意：服务间调用建议通过 Eureka 服务名直连，不走 Zuul
     * 例如：http://cultural-service:7004/api/cultural/products
     */
    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }
}
```

### 5.4 ⚠️ 关于流式 Agent 的设计取舍

**关键决策**：SSE 流式端点内部使用**非流式 Agent**完成工具调用循环，拿到最终回答后**模拟逐 token 推送**。

**原因**：LangChain4j 的 `StreamingChatLanguageModel` 在流式模式下**不会自动完成工具调用的多轮循环**。当 LLM 决定调用工具时，前端收到的第一个"token"可能是工具调用的 JSON 片段而非自然语言文本，会直接破坏用户体验。且国产模型（DeepSeek/通义千问）在流式工具调用场景下的接口兼容性未经充分验证。

**⚠️ 体验风险（需提前验证）**：
模拟流式方案存在一个关键 UX 缺陷，必须提前验证并缓解：

```
用户在聊天面板输入问题
  → Agent 开始思考（DeepSeek API 调用延迟 ~5-15s）
  → 工具调用循环（又一轮 API 调用延迟）
  → LLM 完整生成回答
  → 模拟逐字打字机（30ms/字 × ~300字 ≈ 9s 额外等待）
                    └─ 用户看到的总等待时间 ≈ 15-25 秒首字出现！
```

**缓解措施（实施前需二选一）**：
1. **优先发占位事件**：Agent 开始工作后立即发出 `tool_start`（"AI 导游正在思考..."），在 SSE 事件序列中最先推送，让前端显示加载状态（约提前 5-15 秒给用户反馈）
2. **卸除模拟延迟**：去掉 `Thread.sleep(30)` 的逐字延迟，直接一次性推送完整内容（牺牲打字机效果换取响应速度）—— 推荐 H5 首版先用此方案，流式体验以后再打磨

详见第 7.1 节的具体实现。

## 6. 详细设计：知识库 RAG

### 6.1 知识文档结构

将现有 `ZhaoZhouBridgeKnowledge.java` 中的硬编码拆分为可管理的结构化文档列表：

```java
@Component
public class ZhaoZhouBridgeDocumentLoader {
    
    public List<Document> loadDocuments() {
        return List.of(
            // 总体介绍
            Document.from("赵州桥...", 
                Metadata.from("name", "赵州桥总体介绍")
                        .add("category", "overview")
                        .add("order", 0)),
            
            // 各构件
            Document.from("主拱是赵州桥最核心的结构构件...",
                Metadata.from("name", "主拱")
                        .add("category", "structure")
                        .add("keywords", "主拱,大拱,主券,拱圈")
                        .add("order", 1)),
            
            Document.from("腹拱（小拱）是赵州桥最具创新性的结构特征...",
                Metadata.from("name", "腹拱")
                        .add("category", "structure")
                        .add("keywords", "腹拱,小拱,小券,敞肩")
                        .add("order", 2)),
            
            // ... 桥台、栏板、望柱、拱石、铁件、桥面、基础
        );
    }
}
```

**优点**：
- 文档独立于代码，未来可迁移到外部文件（JSON/YAML/MD）
- 每段文档携带结构化元数据，便于精确检索
- 可随时新增构件知识，无需修改代码逻辑

### 6.2 Embedding 存储初始化

```java
@Configuration
public class EmbeddingStoreConfig {
    
    @Value("${ai.embedding.min-score:0.5}")
    private double minScore;
    
    @Bean
    public EmbeddingStore<TextSegment> embeddingStore(
            List<Document> documents,
            EmbeddingModel embeddingModel) {
        
        InMemoryEmbeddingStore<TextSegment> store = new InMemoryEmbeddingStore<>();
        
        List<TextSegment> segments = documents.stream()
            .map(doc -> TextSegment.from(doc.text(), doc.metadata()))
            .collect(Collectors.toList());
        
        // 批量 embedding 并存入
        List<Embedding> embeddings = embeddingModel.embedAll(segments).content();
        store.addAll(embeddings, segments);
        
        log.info("EmbeddingStore 初始化完成，共 {} 个文档片段", documents.size());
        return store;
    }
}
```

### 6.3 Embedding 模型选择

使用 `bge-small-zh`（BAAI 通用中文 Embedding 模型）：
- 模型大小：约 50MB
- 向量维度：512
- 特点：中文语义理解好，轻量适合本地运行
- 依赖：`langchain4j-embeddings-bge-small-zh`

**⚠️ 依赖验证（实施前必须先验证）**：
```
1. 确认 langchain4j-embeddings-bge-small-zh 在 1.0.0-beta1 下存在且可解析
2. 该依赖背后依赖 ONNX Runtime (~20MB) + bge-small-zh 模型文件 (~50MB)
3. 构建和启动时间显著增加（首次 Maven 拉取 ~3-5 min）
4. 如果拉取失败，备选方案：
   a) 使用 langchain4j-embeddings 模块 + dashscope text-embedding-v2 API（云端）
   b) 在 pom.xml 中手动添加 ONNX Runtime 排除和替换版本
```
**建议**：进入实施阶段时，第一件事就是 `cd ai-guide-backend && mvn dependency:tree` 确认能否拉通完整依赖链。

```yaml
ai:
  embedding:
    model: bge-small-zh
    min-score: 0.5  # 检索最低相似度阈值
```

### 6.4 知识点扩展机制

知识库内容保持与现有硬编码一致，但预留了两种扩展路径：

**路径 A（推荐）**：在 `src/main/resources/knowledge/` 目录下放 Markdown 文件，启动时自动加载
```yaml
# 未来迁移方向
ai:
  knowledge:
    location: classpath:knowledge/*.md
    auto-reload: false  # 开发时可设为 true
```

**路径 B**：通过管理 API 动态添加知识点（预留，暂不实现）

## 7. 详细设计：SSE 流式接口

### 7.1 核心策略

**关键设计决策**：SSE 端点内部使用**非流式 Agent**完成工具调用循环，拿到完整回答后，再**模拟逐 token 推送**给前端。

**原因**：
1. LangChain4j 的 `StreamingChatLanguageModel` 在流式模式下不会自动完成工具调用的多轮循环
2. 国产模型（DeepSeek/通义千问）的流式工具调用接口兼容性未经充分验证
3. 非流式 Agent 稳定可靠，可保证工具调用正确执行后再展示结果

**⚠️ 已识别的体验风险**：
模拟流式方案下，从用户发消息到看到第一个文字，总延迟约为 **Agent 思考时间 + LLM 生成时间 + 模拟打字时间**，在 DeepSeek API（延迟通常 5-15s）下可能达到 15-25 秒，用户体验不可接受。

**缓解策略（二选一，实施前需确认）**：
| 方案 | 优点 | 缺点 | 推荐场景 |
|------|------|------|---------|
| **A. 占位事件 + 打字机** | 用户第一时间看到"思考中"状态，有打字机效果 | 首字仍需等待 Agent 完整执行完毕 | 演示/展示场景 |
| **B. 去掉逐字延迟** | 首字出现后立即推送全部内容，总等待时间最短 | 失去打字机效果（内容一次性出现） | 🏆 **首版推荐** |

**推荐**：首版先做方案 B（`tool_start` 占位 + 非流式调用完成后一次性推送），上线后观察实际 API 延迟，再决定是否打磨打字机效果。

**SSE 事件序列**：
```
                    Agent 内部（不可见）             前端可见 SSE 事件
                    ────────────────              ─────────────────
用户发送消息
       │
       ▼
   非流式 Agent 开始工作
       │
       ├── LLM 判断需要调用工具
       ├── 框架执行工具（如 queryProducts）
       ├── 工具结果返回 LLM
       └── LLM 生成最终回答
              │
              ▼
         拿到完整回答字符串
              │
              ▼
         开始模拟流式推送 ──────────────→  event: tool_start (工具开始)
                                          event: tool_result (工具结果)
                                          event: token (逐字)
                                          event: token
                                          ...
                                          event: done
```

### 7.2 接口设计

```java
@RestController
@RequestMapping("/api/ai")
public class AiGuideController {

    // 自定义线程池，避免 ForkJoinPool 被长时间 SSE 连接占满
    private final ExecutorService sseExecutor = Executors.newCachedThreadPool();
    
    /**
     * SSE 流式 AI 讲解（内部使用非流式 Agent + 模拟流式推送）
     * 
     * 专供 H5 前端使用，实现打字机效果
     * 事件类型：
     *   - tool_start: 工具开始调用，data = JSON (工具名+参数)
     *   - tool_result: 工具返回结果，data = JSON (工具名+结果)
     *   - token: 逐字 AI 回答内容
     *   - done: 流结束
     *   - error: 错误
     */
    @GetMapping(value = "/explain/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter explainStream(
            @RequestParam(required = false) String componentName,
            @RequestParam(required = false) String question,
            @RequestParam(required = false) String sessionId) {
        
        // 生成或复用 sessionId
        if (sessionId == null || sessionId.isBlank()) {
            sessionId = UUID.randomUUID().toString();
        }
        
        SseEmitter emitter = new SseEmitter(180_000L);
        String finalSessionId = sessionId;
        
        // 防止重复关闭 SseEmitter
        AtomicBoolean completed = new AtomicBoolean(false);
        
        emitter.onCompletion(() -> completed.set(true));
        emitter.onTimeout(() -> completed.set(true));
        
        sseExecutor.execute(() -> {
            try {
                // ====== 第一步：构建用户消息 ======
                String userMessage = buildUserMessage(componentName, question);
                
                // ====== 第二步：发送 tool_start 事件 ======
                // 告知前端 Agent 开始思考
                if (!completed.get()) {
                    emitter.send(SseEmitter.event()
                            .name("tool_start")
                            .data("{\"status\":\"thinking\",\"message\":\"AI导游正在思考...\"}"));
                }
                
                // ====== 第三步：调用非流式 Agent（内部自动完成工具调用循环） ======
                AgentResponse agentResponse = agent(finalSessionId, userMessage);
                
                // ====== 第四步：发送 tool_result 事件（如果有工具调用） ======
                if (agentResponse.getToolCalls() != null && !agentResponse.getToolCalls().isEmpty()) {
                    for (ToolCallRecord toolCall : agentResponse.getToolCalls()) {
                        if (!completed.get()) {
                            emitter.send(SseEmitter.event()
                                    .name("tool_result")
                                    .data(objectMapper.writeValueAsString(toolCall)));
                        }
                    }
                }
                
                // ====== 第五步：推送完整回答（首版不模拟逐字延迟，避免 15-25 秒等待） ======
                String answer = agentResponse.getContent();
                if (answer != null) {
                    if (!completed.get()) {
                        emitter.send(SseEmitter.event()
                                .name("token")
                                .data(answer));
                    }
                }
                
                // ====== 未来优化方向：如果 API 延迟 < 3s，可改为逐字推送模式 ======
                // if (answer != null) {
                //     for (char c : answer.toCharArray()) {
                //         if (completed.get()) break;
                //         emitter.send(SseEmitter.event().name("token").data(String.valueOf(c)));
                //         Thread.sleep(30);  // 每字 30ms 模拟打字机
                //     }
                // }
                
                // ====== 第六步：发送完成事件 ======
                if (!completed.get()) {
                    emitter.send(SseEmitter.event()
                            .name("done")
                            .data(""));
                    emitter.complete();
                }
                
            } catch (Exception e) {
                log.error("SSE stream error", e);
                if (!completed.get()) {
                    try {
                        emitter.send(SseEmitter.event()
                                .name("error")
                                .data("服务异常，请稍后重试"));
                        emitter.complete();
                    } catch (IOException ex) {
                        // ignore
                    }
                }
            }
        });
        
        return emitter;
    }
    
    /**
     * 非流式 Agent 调用（内部方法，封装工具调用）
     */
    private AgentResponse agent(String sessionId, String userMessage) {
        String answer = zhaoZhouBridgeAgent.chat(sessionId, userMessage);
        // 从 Agent 执行上下文中提取工具调用记录
        List<ToolCallRecord> toolCalls = toolCallContext.getAndClear(sessionId);
        return AgentResponse.builder()
                .success(true)
                .content(answer)
                .sessionId(sessionId)
                .toolCalls(toolCalls)
                .build();
    }
    
    /**
     * Agent 工具调用版接口（非流式）
     * 
     * 新端点，H5 和小程序均可调用
     * 返回完整的 JSON，包含工具调用结果和 AI 回答
     */
    @PostMapping("/agent")
    public AgentResponse agent(@RequestBody AgentRequest request) {
        String sessionId = request.getSessionId();
        if (sessionId == null || sessionId.isBlank()) {
            sessionId = UUID.randomUUID().toString();
        }
        return agent(sessionId, request.getMessage());
    }
}
```

### 7.3 SSE 事件格式

```
事件流示例（用户提问"有什么纪念品推荐？"）：

event: tool_start
data: {"status":"thinking","message":"AI导游正在思考..."}

event: tool_result
data: {"toolName":"queryProducts","input":{"preferences":"赵州桥纪念品","maxResults":3},"output":"为您找到以下推荐商品：\n1. 🏛️ 赵州桥微缩模型 ¥68\n2. ..."}

event: token
data: 为

event: token
data: 您

event: token
data: 推

event: token
data: 荐

...（逐字推送完整回答）

event: done
data: 
```

**无工具调用时**（用户直接问知识性问题）：
```
event: tool_start
data: {"status":"thinking","message":"AI导游正在思考..."}

event: token
data: 赵

event: token
data: 州

...（直接逐字输出知识回答）

event: done
data: 
```

### 7.4 前端消费示例

```javascript
// H5 前端 EventSource 消费（带工具卡片渲染）
const eventSource = new EventSource(`/api/ai/explain/stream?question=${text}&sessionId=${sessionId}`);

let fullContent = '';
let toolResults = [];
let isToolRunning = false;

eventSource.addEventListener('tool_start', (e) => {
    isToolRunning = true;
    setToolStatus('AI导游正在思考...');
});

eventSource.addEventListener('tool_result', (e) => {
    const result = JSON.parse(e.data);
    toolResults.push(result);
    setToolResults([...toolResults]);
    isToolRunning = false;
    // 展示工具结果卡片（如商品推荐卡片）
    if (result.toolName === 'queryProducts') {
        showProductCard(result.output);
    }
});

eventSource.addEventListener('token', (e) => {
    fullContent += e.data;
    setDisplayContent(fullContent);
});

eventSource.addEventListener('done', () => {
    eventSource.close();
    setLoading(false);
});

eventSource.addEventListener('error', (e) => {
    console.error('SSE error', e);
    eventSource.close();
});
```

### 7.5 SseEmitter 最佳实践

| 问题 | 方案 |
|------|------|
| **超时** | 设 180 秒（3 分钟），大多数 Agent 调用 + 模拟流式在此时间内完成 |
| **线程池** | 使用 `ExecutorService.newCachedThreadPool()`，避免 `ForkJoinPool.commonPool()` 被长连接占满 |
| **防止重复关闭** | `AtomicBoolean completed` 标记，send 前检查，close 后不再 send |
| **资源清理** | `emitter.onCompletion()` 和 `emitter.onTimeout()` 中设置标记 |
| **心跳** | 如果 Agent 耗时较长（如工具调用慢），每 30 秒发送注释事件保持连接 |

### 7.6 兼容性说明

| 客户端 | 方式 | 说明 |
|--------|------|------|
| H5 网页 | EventSource | 浏览器原生支持，零依赖 |
| 微信小程序 | 保持原 POST `/api/ai/explain` | 小程序对 EventSource 支持有限，暂不改 |
| Postman / curl | 标准 SSE | 可测试，逐行输出 |

## 8. 详细设计：H5 全景前端

### 8.1 项目结构

```
zhqiao-h5/
├── index.html
├── vite.config.js
├── package.json
├── public/
│   └── panoramas/              # 全景图素材
│       ├── main_bridge.jpg     # 赵州桥全景（主视角）
│       ├── main_arch.jpg       # 主拱特写
│       ├── railing.jpg         # 栏板特写
│       └── ...                 # 复用小程序现有素材
├── src/
│   ├── App.jsx                 # 跟组件
│   ├── App.css
│   ├── main.jsx                # 入口
│   ├── config.js               # API 地址配置
│   │
│   ├── components/
│   │   ├── PanoramaViewer.jsx  # Three.js 360° 全景球体
│   │   ├── HotspotMarker.jsx   # 3D 热点标记（可交互发光圆点）
│   │   ├── HotspotTooltip.jsx  # 热点悬浮提示（构件名称+简介）
│   │   ├── AiChatPanel.jsx     # AI 对话面板（SSE 流式 + 消息列表）
│   │   ├── ToolResultCard.jsx  # 工具调用结果卡片
│   │   │   ├── KnowledgeCard    # 科普知识结果
│   │   │   ├── ProductCard      # 文创推荐结果
│   │   │   └── RouteCard        # 路线规划结果
│   │   ├── ComponentList.jsx  # 构件快捷选择列表（侧边栏）
│   │   └── Header.jsx          # 顶部导航
│   │
│   ├── api/
│   │   └── ai.js               # 后端 API 封装
│   │
│   └── constants/
│       └── hotspots.js         # 热点位置配置（球面坐标）
│
└── README.md
```

### 8.2 全景组件设计

```jsx
// PanoramaViewer.jsx — 核心全景展示组件
import { Canvas, useLoader, useFrame } from '@react-three/fiber';
import { Sphere, Html } from '@react-three/drei';
import * as THREE from 'three';

// 热点配置
const HOTSPOTS = [
  { id: 'main_arch', name: '主拱', theta: 0.2, phi: 0.3, color: '#FFD700' },
  { id: 'small_arch', name: '腹拱', theta: 0.8, phi: 0.4, color: '#FF6B6B' },
  { id: 'railing', name: '栏板', theta: 1.5, phi: 0.35, color: '#4ECDC4' },
  { id: 'pillar', name: '望柱', theta: 2.1, phi: 0.5, color: '#45B7D1' },
];

function PanoramaViewer({ onHotspotClick }) {
  return (
    <Canvas camera={{ fov: 75, position: [0, 0, 0.1] }}>
      <ambientLight />
      <PanoramaSphere texture="/panoramas/main_bridge.jpg" />
      {HOTSPOTS.map(hotspot => (
        <HotspotMarker 
          key={hotspot.id}
          position={sphericalToCartesian(hotspot.theta, hotspot.phi, 5)}
          {...hotspot}
          onClick={() => onHotspotClick(hotspot)}
        />
      ))}
      <OrbitControls enableZoom={true} rotateSpeed={0.5} />
    </Canvas>
  );
}

// 热点标记组件 — 带脉冲动画的 3D 标记点
function HotspotMarker({ position, name, color, onClick }) {
  const ref = useRef();
  useFrame((state) => {
    ref.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 2) * 0.15);
  });
  
  return (
    <mesh ref={ref} position={position} onClick={onClick}>
      <sphereGeometry args={[0.08, 16, 16]} />
      <meshBasicMaterial color={color} />
      <Html distanceFactor={2}>
        <div className="hotspot-label">{name}</div>
      </Html>
    </mesh>
  );
}
```

### 8.3 AI 聊天面板

```jsx
// AiChatPanel.jsx — SSE 流式聊天面板
function AiChatPanel({ sessionId, initialComponent }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  
  // 发送消息（SSE 流式）
  const sendMessage = async (text, componentName) => {
    setStreaming(true);
    
    // 添加用户消息到列表
    const userMsg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    
    // 创建 AI 消息占位（逐步填充）
    const aiMsg = { role: 'assistant', content: '' };
    setMessages(prev => [...prev, aiMsg]);
    
    const eventSource = new EventSource(
      `${API_BASE}/api/ai/explain/stream?` +
      `question=${encodeURIComponent(text)}&` +
      `sessionId=${sessionId}`
    );
    
    eventSource.addEventListener('token', (e) => {
      aiMsg.content += e.data;
      setMessages(prev => [...prev]);  // 触发 re-render
    });
    
    eventSource.addEventListener('done', () => {
      eventSource.close();
      setStreaming(false);
    });
  };
  
  return (
    <div className="chat-panel">
      <div className="message-list">
        {messages.map((msg, i) => (
          <MessageBubble key={i} message={msg} />
        ))}
        {streaming && <TypingIndicator />}
      </div>
      <ChatInput value={input} onChange={setInput} onSend={sendMessage} />
    </div>
  );
}
```

### 8.4 全景与 AI 面板的交互流程

```
页面加载
  │
  ├── 初始化 Three.js 场景
  ├── 加载 360° 全景纹理贴图
  ├── 在球体内表面渲染纹理
  └── 在预定热点位置创建 3D 标记（带脉冲动画）
        │
用户点击热点（如"主拱"）
  │
  ├── 移除热点选择界面
  ├── 弹出 AI 聊天面板（从右侧滑入）
  ├── 自动发送请求：componentName = "主拱"
  ├── EventSource 接收 SSE 流
  ├── 逐字渲染在聊天面板
  └── 用户可继续追问（多轮对话）
        │
用户输入："有什么纪念品推荐？"
  │
  ├── Agent 调用 queryProducts 工具
  ├── 工具结果返回 LLM
  ├── LLM 生成推荐语
  ├── SSE 流式输出
  └── 前端展示推荐卡片（图片+价格+链接）
```

## 9. 记忆架构设计

参考 hello-agents 的四层记忆架构，结合本项目实际需求调整：

### 9.1 各层职责

| 层级 | 存储位置 | 生命周期 | 内容 | 容量控制 |
|------|---------|---------|------|---------|
| **工作记忆** | `ConcurrentHashMap<String, List<ChatMessage>>` | 服务运行期间 | 当前对话消息列表（含 SystemPrompt） | Token 数 ≤ 4000，超出时丢弃最早的非系统消息 |
| **情景记忆** | MySQL `conversation_history` 表 | 持久化 | 历史对话摘要（user + ai 消息原文） | 按 sessionId 查询，每条对话独立 |
| **语义记忆** | InMemoryEmbeddingStore | 服务启动时加载 | 赵州桥知识文档向量库 | 按 minScore 阈值过滤无关结果 |
| **感知记忆** | — | — | 暂不实现 | — |

### 9.2 工作记忆 Token 管理

```java
@Component
public class WorkingMemoryManager {
    
    private final Map<String, List<ChatMessage>> sessions = new ConcurrentHashMap<>();
    private static final int MAX_TOKENS = 4000;
    
    public List<ChatMessage> getOrCreateSession(String sessionId) {
        return sessions.computeIfAbsent(sessionId, k -> {
            List<ChatMessage> messages = new ArrayList<>();
            messages.add(SystemMessage.from(SYSTEM_PROMPT));
            return messages;
        });
    }
    
    public void addMessage(String sessionId, ChatMessage message) {
        List<ChatMessage> messages = sessions.get(sessionId);
        if (messages == null) return;
        
        messages.add(message);
        trimToTokenLimit(messages);
    }
    
    private void trimToTokenLimit(List<ChatMessage> messages) {
        // 保留 SystemPrompt + 最近 N 轮对话（user + ai 成对），避免上下文过长
        // N 取 10 轮 = 最多 21 条（1 条 SystemPrompt + 20 条对话消息）
        final int MAX_ROUNDS = 10;
        
        // 消息结构: [0] = SystemPrompt, [1] = User1, [2] = AI1, [3] = User2, [4] = AI2, ...
        if (messages.size() > 1 + MAX_ROUNDS * 2) {
            List<ChatMessage> systemMsg = List.of(messages.get(0));
            // 取最近的 MAX_ROUNDS 轮
            List<ChatMessage> recentRounds = messages.subList(
                messages.size() - MAX_ROUNDS * 2,
                messages.size()
            );
            messages.clear();
            messages.addAll(systemMsg);
            messages.addAll(recentRounds);
        }
    }
    
    // 简单 token 估算（⚠️ 中文偏差较大：实际 DeepSeek 中文约 1.8-2.0 tokens/字，此处按 1.5 估算会偏低约 15-30%）
    // 更好的做法：使用 LangChain4j 的 TokenCountEstimator，或直接用模型 tokenizer 精确计数
    // 当前 4000 上限按此估算是残值，实际达到约 3200 tokens 时应触发截断
    private int estimateTokenCount(List<ChatMessage> messages) {
        return messages.stream()
            .mapToInt(m -> {
                String text = m instanceof SystemMessage ? ((SystemMessage)m).text()
                            : m instanceof UserMessage ? ((UserMessage)m).singleText()
                            : ((AiMessage)m).text();
                return (int)(text.length() * 1.5);
            })
            .sum();
    }
}
```

### 9.3 情景记忆（MySQL）

```sql
-- 对话历史表
CREATE TABLE IF NOT EXISTS conversation_history (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_id  VARCHAR(64)   NOT NULL,
    role        VARCHAR(16)   NOT NULL COMMENT 'user / assistant / system',
    content     TEXT          NOT NULL,
    tool_calls  JSON          NULL     COMMENT '工具调用记录',
    metadata    JSON          NULL     COMMENT '扩展元数据',
    created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_session_id (session_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

**说明**：情景记忆本次仅做"存储"不做"检索"（即不主动从历史对话中提取信息增强当前对话），但预留了存储能力，为将来"跨会话记忆"打基础。

## 10. API 接口定义

### 10.1 接口一览

| 方法 | 路径 | 说明 | 客户端 | 状态 |
|------|------|------|--------|------|
| POST | `/api/ai/explain` | AI 讲解（原有） | 小程序 | 不改 |
| DELETE | `/api/ai/session/{sessionId}` | 清除会话（原有） | 小程序 | 不改 |
| GET | `/api/ai/health` | 健康检查（原有） | 通用 | 不改 |
| **POST** | `/api/ai/agent` | AI Agent 工具调用版 | H5 / 小程序 | 新增 |
| **GET** | `/api/ai/explain/stream` | SSE 流式 AI 讲解 | H5 | 新增 |

### 10.2 POST /api/ai/agent

**Request**:
```json
{
    "message": "我想买点赵州桥纪念品，有什么推荐？",
    "sessionId": "optional-session-id"
}
```

**Response**:
```json
{
    "success": true,
    "content": "为您推荐以下文创产品：\n1. 🏛️ 赵州桥微缩模型 ¥68 — 精雕细琢...\n2. ...",
    "sessionId": "generated-or-provided-session-id",
    "toolCalls": [
        {
            "toolName": "queryProducts",
            "input": { "preferences": "赵州桥纪念品", "maxResults": 3 },
            "output": "...工具原始返回..."
        }
    ]
}
```

### 10.3 GET /api/ai/explain/stream

**Query Parameters**:
```
componentName: string?   // 构件名称（可选）
question: string?        // 用户问题（可选）
sessionId: string?       // 会话 ID（可选）
```

**Response**: SSE 事件流，格式见 [7.2 节](#72-sse-事件格式)

### 10.4 错误处理策略

| 错误类型 | HTTP 状态码 | 行为 |
|---------|------------|------|
| 参数校验失败 | 400 | 返回错误 JSON |
| Agent 执行超时 | 504 | SSE emitter 发 error 事件后关闭 |
| LLM API 调用失败 | 502 | 返回 fallback 提示，保留会话 |
| 工具调用失败 | — | 返回 LLM 生成的"该功能暂时不可用"文案 |
| 未知错误 | 500 | 日志记录 + 通用错误提示 |

**原则**：所有接口保证不抛出未捕获异常，ControllerAdvice 兜底。

## 11. 数据模型

### 11.1 新增 DTO

```java
// AgentRequest.java
@Data
public class AgentRequest {
    @NotBlank(message = "消息内容不能为空")
    private String message;
    private String sessionId;
}

// AgentResponse.java
@Data
@Builder
public class AgentResponse {
    private boolean success;
    private String content;
    private String sessionId;
    private List<ToolCallRecord> toolCalls;
    private String error;
}

// ToolCallRecord.java
@Data
public class ToolCallRecord {
    private String toolName;
    private Map<String, Object> input;
    private Object output;
}
```

### 11.2 原有 DTO 不变

`ExplainRequest`、`ExplainResponse` 保持原有结构，不影响小程序端。

## 12. 部署方案

### 12.1 部署架构

```
H5 前端（静态站点）
  └── Vercel (自动 HTTPS + CDN)
       └── API_BASE_URL → 指向 ngrok 隧道
                             │
后端 Spring Cloud 微服务（本地运行）           
  └── ngrok 隧道 (:8000) ← 已有
       └── Zuul 网关 :8000
            └── ai-guide-backend :8080 (Agent 核心)
            └── cultural-service :7004 (文创商品)
            └── ...
```

### 12.2 步骤

1. **启动后端服务**（已配置好启动脚本）
2. **启动 ngrok 隧道**（已配有 `vbrt5eemmz6k` 隧道）
3. **H5 前端配置** `config.js` 中的 `API_BASE_URL` 指向 ngrok 地址
4. **部署 H5**：`npm run build` → 上传到 Vercel

### 12.3 Vercel 部署

```bash
# 安装 Vercel CLI
npm i -g vercel

# 在项目根目录
vercel --prod

# 或：连接 GitHub 仓库，push 自动部署
```

**vercel.json**:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite"
}
```

## 13. 实施计划

### 13.1 任务分解与预估时间

#### 第一批：后端 Agent 核心（约 3 小时）⭐ 优先执行

| 序号 | 任务 | 工作量 | 产出 |
|------|------|--------|------|
| 1.1 | 添加 Embedding 依赖到 pom.xml（⚠️ 先验证 langchain4j-embeddings-bge-small-zh 在 1.0.0-beta1 下是否存在，若失败则切换云端方案） | 5 min | 修改 pom.xml |
| 1.2 | 知识文档拆分（硬编码 → Document 列表） | 20 min | ZhaoZhouBridgeDocumentLoader.java |
| 1.3 | EmbeddingStore 配置 Bean | 15 min | EmbeddingStoreConfig.java |
| 1.4 | 实现 searchKnowledge 工具 | 20 min | SearchKnowledgeTool.java |
| 1.5 | 实现 queryProducts 工具（⚠️ 需用 ParameterizedTypeReference 解析 ApiResponse<Page<Product>> 嵌套结构；另需在 AgentConfig 中加 RestTemplate Bean） | 45 min | QueryProductsTool.java（含 RestTemplate + 嵌套泛型解析） |
| 1.6 | 实现 planRoute 工具 | 15 min | PlanRouteTool.java |
| 1.7 | Agent 接口定义 + AiServices 装配（含 RestTemplate Bean） | 20 min | ZhaoZhouBridgeAgent.java + AgentConfig.java |
| 1.8 | SSE 流式端点 (explain/stream)（⚠️ 使用非流式 Agent + 一次性推送，不模拟逐字延迟，避免 15-25s 空白等待） | 25 min | AiGuideController 新增方法 |
| 1.9 | Agent 端点 (POST /agent) | 15 min | AiGuideController 新增方法 |
| 1.10 | 新增 DTO 定义 | 10 min | AgentRequest/AgentResponse/ToolCallRecord |
| 1.11 | 编译 + 错误修复 | 15 min | — |

**小计：约 3 小时**

#### 第二批：H5 前端（约 4 小时）

| 序号 | 任务 | 工作量 | 产出 |
|------|------|--------|------|
| 2.1 | React + Vite 项目初始化 | 15 min | 项目骨架 |
| 2.2 | Three.js 全景球体组件 | 40 min | PanoramaViewer.jsx |
| 2.3 | 3D 热点标记（脉冲动画） | 30 min | HotspotMarker.jsx |
| 2.4 | 热点悬浮提示（tooltip） | 15 min | HotspotTooltip.jsx |
| 2.5 | SSE 流式聊天面板 | 40 min | AiChatPanel.jsx |
| 2.6 | 工具调用结果卡片（科普/产品/路线） | 25 min | ToolResultCard.jsx 系列 |
| 2.7 | API 封装层 | 15 min | api/ai.js |
| 2.8 | 整体 UI 样式打磨 | 30 min | App.css + 组件样式 |
| 2.9 | 联调测试 | 20 min | — |

**小计：约 4 小时**

#### 第三批：收尾部署（约 1 小时）

| 序号 | 任务 | 工作量 | 产出 |
|------|------|--------|------|
| 3.1 | Postman 测试全部新接口 | 20 min | 测试通过 |
| 3.2 | H5 连接后端联调 | 20 min | 端到端可用 |
| 3.3 | Vercel 部署 | 10 min | 在线 URL |
| 3.4 | 更新 README | 10 min | 文档更新 |

**小计：约 1 小时**

### 13.2 总计

**核心工作时间：约 7-8 小时**（分 2-3 天完成）

### 13.3 依赖关系

```
1.1 (pom.xml 加依赖)
  │
  ├── 1.2 (文档拆分) → 1.3 (EmbeddingStore)
  │                           │
  │                           └── 1.4 (searchKnowledge 工具)
  │                                           │
  └── 1.5 (queryProducts 工具)                │
      └── 1.6 (planRoute 工具)                │
              └────────┬──────────────────────┘
                       │
                 1.7 (Agent 装配)
                       │
                 1.8 (SSE 端点)  ←─── 2.5 (H5 聊天面板)
                 1.9 (Agent 端点) ←─── 2.6 (H5 结果卡片)
                       │
                       3.1-3.3 (联调 + 部署)
```

**说明**：1.1-1.6 可并行推进（独立文件）；第二批和第三批依赖第一批完成，但 2.1 (项目初始化) 可提前开始。

## 14. 开放问题与备选方案

### 14.1 开放问题

| 问题 | 待决策方向 | 建议 |
|------|-----------|------|
| H5 全景图素材来源 | 复用小程序现有素材 vs 重新拍摄 | 复用现有素材，节省时间 |
| Embedding 模型选择 | bge-small-zh vs 其他 | bge-small-zh 平衡效果和体积 |
| 文创商品推荐策略 | 简单关键词过滤 vs 语义匹配 | 先用关键词过滤，未来升格 |
| 路线规划数据源 | 硬编码模板 vs 接入地图 API | 先用硬编码，展示能力为主 |
| 部署后 HR 访问方式 | Vercel + ngrok 组合是否够稳定 | 演示场景足够，生产环境再考虑服务器 |

### 14.2 备选方案

| 决策项 | 主方案 | 备选 | 切换条件 |
|--------|--------|------|---------|
| H5 框架 | React + Vite | Vue 3 + Vite | 如果团队 React 经验不足 |
| 向量存储 | InMemoryEmbeddingStore | pgvector + PostgreSQL | 需要持久化向量且数据量大时 |
| Embedding 模型 | bge-small-zh（本地） | dashscope text-embedding-v2（云端） | 本地模型效果不够时 |
| 流式方案 | SSE | WebSocket | 需要双向通信时 |
| H5 部署 | Vercel | GitHub Pages / 自购服务器 | Vercel 网络不稳定 |

### 14.3 风险与缓解

| 风险 | 可能性 | 影响 | 缓解措施 |
|------|--------|------|---------|
| LangChain4j 工具调用在国产模型上不稳定 | 中 | 高 | 先做非流式版本兜底；准备好 prompt 调优 |
| 国产开放 API 延迟高，流式体验差 | 中 | 中 | 设置合理的 SSE 超时；UI 上显示加载状态 |
| 部署后 HR 访问时本地后端关机 | 高 | 高 | 准备录屏演示作为备选方案 |
| Three.js 在全景图上定位热点精度 | 低 | 低 | 离线调整热点坐标即可 |
| React 学习曲线 | 中 | 低 | 项目复杂度低（单页 SPA），上手快 |

---

## 附录 A：现有代码参考位置

| 文件 | 路径 | 说明 |
|------|------|------|
| 主入口 | `backend/ai-guide-backend/src/main/java/.../AiGuideApplication.java` | `@EnableDiscoveryClient` |
| Controller | `.../controller/AiGuideController.java` | REST API 入口 |
| Service | `.../service/AiGuideService.java` | 核心逻辑（需改造） |
| 知识库 | `.../knowledge/ZhaoZhouBridgeKnowledge.java` | 硬编码知识（需拆分） |
| 模型配置 | `.../config/AiModelConfig.java` | LLM 连接配置 |
| 请求 DTO | `.../dto/ExplainRequest.java` | 现有请求格式 |
| 响应 DTO | `.../dto/ExplainResponse.java` | 现有响应格式 |
| pom.xml | `backend/ai-guide-backend/pom.xml` | 依赖管理 |
| 小程序 AI 面板 | `miniprogram-1/pages/index/index.js` | 前端调用示例 |
| 小程序 AI 服务 | `miniprogram-1/utils/aiservice.js` | API 封装 |

## 附录 B：参考资料

- [LangChain4j 官方文档](https://docs.langchain4j.dev/) — Tools、RAG、AiServices
- [hello-agents 记忆架构](https://github.com/langchain4j/hello-agents) — 四层记忆设计参考
- [react-three-fiber 文档](https://docs.pmnd.rs/react-three-fiber) — React 的 Three.js 绑定
- [@react-three/drei](https://github.com/pmndrs/drei) — Three.js 辅助组件库
