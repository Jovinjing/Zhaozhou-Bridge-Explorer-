# 会话交接文档

> 生成时间：2026-07-20 14:50
> 上一任：雅 (Ya)
> 下一任：雅 (Ya)

---

## 一、项目概况

**项目**：赵州桥科普小程序3.0  
**根目录**：`D:\2026大三下\微信小程序\赵州桥科普小程序3.0\`  
**Git**：已初始化，3 次提交，当前在 `master` 分支  
**远程仓库**：`https://github.com/Jovinjing/Zhaozhou-Bridge-Explorer-`（暂未推送）  

### 设计文档
- `技术设计文档-赵州桥AI讲解Agent升级.md`（v1.2，已采纳 grill-me 审查意见）
- `优化方案-细化版.md`

---

## 二、已完成的工作

### 2.1 项目初始化
- 从 `demo1` 全量迁移所有微服务到 `3.0/backend/`
- 清理了无用文件（api-auto-test, jmeter, postman 等）
- 初始化 Git，提交 `chore: init 赵州桥科普小程序3.0 from demo1 base`

### 2.2 依赖验证
- 在 `pom.xml` 新增 `langchain4j-embeddings-bge-small-zh` 依赖
- Maven Central 可正常拉取（1.0.0-beta1 存在）
- 传递依赖（ONNX Runtime 1.20.0, DJL 0.31.1, JNA 等）均解析成功
- 提交：`chore: add langchain4j-embeddings-bge-small-zh dependency`

### 2.3 后端 Agent 核心（第一批，全部完成 ✅ 编译通过）
| # | 文件 | 说明 |
|---|------|------|
| 1.1 | `pom.xml` | 添加 Embedding 依赖 |
| 1.2 | `ZhaoZhouBridgeDocumentLoader.java` | 知识文档拆分为结构化 Document 列表 |
| 1.3 | `EmbeddingStoreConfig.java` | InMemoryEmbeddingStore + bge-small-zh |
| 1.4 | `SearchKnowledgeTool.java` | 向量语义检索工具 |
| 1.5 | `QueryProductsTool.java` | 文创商品查询（调 cultural-service API） |
| 1.6 | `PlanRouteTool.java` | 路线规划（硬编码模板） |
| 1.7 | `ZhaoZhouBridgeAgent.java` | Agent 接口定义（AiServices） |
| 1.7 | `AgentConfig.java` | Agent 装配 + RestTemplate Bean |
| 1.8 | `AiGuideController.java` | 新增 SSE 流式端点 + POST /agent |
| 1.10 | `AgentRequest/AgentResponse/ToolCallRecord.java` | 新增 DTO |

### 2.4 grill-me 审查已采纳的修改（技术设计文档 v1.1→v1.2）
1. **queryProducts API 解析修正**：`ApiResponse<Page<Product>>` 嵌套结构，`data.content[]` 才是列表
2. **移除 `@ToolMemoryId`**：错误地用于 `int maxResults`
3. **SSE 模拟流式改为一次性推送**：避免 15-25s 空白等待
4. **Embedding 依赖验证提示**：ONNX Runtime 50MB 需注意构建时间
5. **新增 RestTemplate Bean**：AgentConfig 中定义
6. **中文 Token 计数偏差标注**：`length * 1.5` 对 DeepSeek 偏低 15-30%
7. **实施计划表中对应任务加注风险说明**

---

## 三、待完成的任务（按优先级）

### 🔴 P0：写的 CLAUDE.md（用户明确要求）
在 `赵州桥科普小程序3.0/` 根目录创建 `.claude/CLAUDE.md` 或直接用 CLAUDE.md，内容需声明：
- 雅（Ya）在 `赵州桥科普小程序3.0/` 工作区内的增删改权限
- 必要时可以使用 Tavily 获取素材
- 使用 Playwright 验证网站实现
- 使用 Omnibase(MCP) 验证数据库数据
- 使用 GitHub MCP 推送代码到远程仓库 `https://github.com/Jovinjing/Zhaozhou-Bridge-Explorer-`
- 代码推送到 `feature` 分支，不要覆盖 `main`

### 🟠 P1：H5 前端（第二批）
React + Vite + Three.js 全景 + SSE 聊天面板，项目在 `zhqiao-h5/` 目录：
- 2.1: 项目初始化（React+Vite 骨架）
- 2.2: Three.js 全景球体组件（PanoramaViewer.jsx）
- 2.3: 3D 热点标记（HotspotMarker.jsx）
- 2.4: 热点悬浮提示（HotspotTooltip.jsx）
- 2.5: SSE 流式聊天面板（AiChatPanel.jsx）
- 2.6: 工具调用结果卡片（ToolResultCard.jsx 系列）
- 2.7: API 封装层（api/ai.js）
- 2.8: 整体样式 + 联调

### 🟡 P2：部署收尾（第三批）
- 3.1: Postman 测试全部新接口
- 3.2: H5 连接后端联调
- 3.3: Vercel 部署
- 3.4: 更新 README
- 3.5: Git 推送到远程 `feature` 分支

### 🔵 P3：后端剩余工作
- 验证 SSE 端点实际流式体验（当前为一次性推送，体验是否可接受）
- 加入 MySQL 情景记忆持久化（conversation_history 表）
- Token 管理精确化（当前用简单 `length * 1.5` 估算）

---

## 四、当前 Git 状态

```
1a74760 chore: init 赵州桥科普小程序3.0 from demo1 base
5c53a2b chore: add langchain4j-embeddings-bge-small-zh dependency
2b69fa7 feat: backend agent core
```

- 工作区干净（无未跟踪/修改文件）
- 分支：`master`
- 远程尚未推送

---

## 五、已知风险 & 遗留问题

| 风险 | 影响 | 状态 |
|------|------|------|
| `Metadata.add()` 废弃（1.0.0-beta1） | 编译 warning，不影响运行 | ✅ 已改用 `.put()` |
| `ChatLanguageModel.generate(List)` 废弃 | 原 AiGuideService 中的调用，不影响运行 | 等待后续重构清理 |
| 全量微服务是否能启动 | Eureka+Zuul+各个服务依赖链复杂 | 尚未验证 |
| SSE 一次性推送体验 | 首字等待 5-15 秒（DeepSeek API 延迟） | 当前为方案 B，需用户确认是否可接受 |
| 全景图素材 | 是否需要从 demo1 小程序中取 | 待确认 |
| DEEP_SEEK_API_KEY 环境变量 | 启动时需要配置 | 在 application.yml 中用 `${DEEP_SEEK_API_KEY}` |

---

## 六、联系方式

- **用户**：paci
- **环境**：Windows 11, Java 17, Node v24.11.1
- **Java 后端路径**：`D:\Program Files\Python312\python.exe`（如有 Python 需求）
- **启动命令**：各微服务在各自目录下 `mvn spring-boot:run`
