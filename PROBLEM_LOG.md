---
## [第一批 P0 修复：全量体检后的 7 项修正] - 2026-07-22

**背景：** 全量代码审查产出 41 条问题清单后，优先修复了 7 项 P0/P1 阻塞级问题。以下逐一说明问题现象、不解决的影响、根因和修改方式。

---

### 1. AI 页面双倍渲染 (P0-1-1)

**现象：** 点击导航栏"AI 科普"进入全景页后，浏览器卡顿、帧率骤降，页面切换明显迟钝。

**不解决的影响：** 两个 Three.js WebGL 场景同时渲染 → GPU 负载翻倍 → 低端设备直接卡死。且两个 SSE 连接同时建立 → 每次提问发出两个请求 → AI 回答返回两次，消息列表出现重复内容。

**根因：** `App.jsx` 中 `isAiPage ? <AiPanoramaPage />` 分支与 `renderPage()` 的 `case 'ai'` 各渲染了一次 `<AiPanoramaPage>`。

**修改：** 删除 `isAiPage` 条件分支，统一用 `renderPage()` 渲染。
```jsx
// 改前
{isAiPage ? <AiPanoramaPage sessionId={sessionId} /> : (
  <main className={...}>{renderPage()}</main>
)}
// 改后
<main className={...}>{renderPage()}</main>
```

---

### 2. toolCalls 工具卡片功能废弃 (P0-1-2)

**现象：** SSE 流结束后用户看不到"知识检索中"、"查询商品中"等工具调用过程，只有思考界面闪烁后突然出文字。

**不解决的影响：** 前端 70 行 ToolCallCard 组件、后端 DTO 字段、SSE 四个事件类型（tool_start/tool_result）全是死代码。维护者每次改 SSE 流程都得多考虑一个从不触发的逻辑分支，增加认知负担。

**根因：** AiServices 内部执行了工具调用，但没有拦截提取记录到响应中，`toolCalls(Collections.emptyList())` 写死为空。

**修改：** 不修复空数据填充问题，而是彻底废弃该功能——简化到极致的 `isThinking` 布尔状态。
- 后端：`AgentResponse.java` 移除 `toolCalls` 字段；Controller 中去掉 `toolCalls(emptyList())` 调用
- 前端 `AiChatPanel.jsx`：移除 `currentToolStatus`/`toolResults` 状态、`onToolStart`/`onToolResult` SSE 回调、整个 `ToolCallCard` 子组件，替换为单行 "AI导游正在思考..."
- 前端 `ai.js`：移除 `tool_start`/`tool_result` 事件监听器，添加注释说明后端仍发 tool_start 事件但不消费
- 清理残留依赖 `useEffect([messages, currentToolStatus])` → `useEffect([messages])`

---

### 3. React state 直接突变 (P0-1-4)

**现象：** 偶发性的 SSE 流式内容被清空——AI 回答到一半突然变空白。之前 PROBLEM_LOG.md 记录过"SSE 内容被清空 bug"但只修了 ref 竞态，没修突变根因。

**不解决的影响：** React 18+ StrictMode 下 `setMessages` 的 updater 函数可能执行多次，直接突变 `last.content` 导致多次操作同一个引用，渲染结果不可预测。这个 bug 的复发概率随并发量增加而升高。

**根因：** `onToken` 和 `onError` 回调中 `last.content = data` 直接在 React state 对象上修改属性，违反了 React 不可变数据原则。

**修改：** `setMessages` updater 中创建新对象代替突变。
```jsx
// 改前 — 直接突变
setMessages(prev => {
  const last = prev[prev.length - 1];
  last.content = content;
  return [...prev];
});
// 改后 — 不可变模式
setMessages(prev => {
  const idx = prev.length - 1;
  if (idx < 0 || prev[idx].role !== 'assistant') return prev;
  const updated = [...prev];
  updated[idx] = { ...updated[idx], content };
  return updated;
});
```
同时去掉 AI 消息占位中已废弃的 `toolCalls: []` 字段。

---

### 4. Order API 路径不匹配 + Vite proxy 缺映射 (P0-1-6)

**现象：** 前端"我的订单"页面发起请求后，浏览器控制台报 `GET /order/all 404`，所有订单功能不可用。

**不解决的影响：** 文创商店完成了下单流程后无法查看订单状态，用户以为下单成功实际上数据不可见。商品服务（goods）同样走不通，门票查询等功能全废。

**根因：**
- 前端调用 `/order/all`，但 Vite proxy 没有对应映射规则，请求命中 `/api` → `localhost:8080`（ai-guide-backend），不是 order 微服务
- goods 同理，网关路由 `/goods-service/**`，但前端路径是 `/goods/all`

**修改：**
- `vite.config.js`：新增两条代理规则，与 cultural-service 的模式保持一致
- `api/index.js`：order 和 goods 路径统一加 `/api/` 前缀
```
改前: GET /order/all   POST /order/pay    → 改后: GET /api/order/all   POST /api/order/pay
改前: GET /goods/all   GET /goods/tickets → 改后: GET /api/goods/all   GET /api/goods/tickets
```

---

### 5. QueryProductsTool 绕过 RestTemplate Bean (P0-1-3)

**现象：** AI Agent 调用"查询商品"工具时，如果将来需要对 RestTemplate 配置超时、拦截器、日志装饰，所有配置不生效。

**不解决的影响：** `AgentConfig.java` 中显式定义的 `@Bean RestTemplate` 形同虚设。未来添加统一的 API 调用日志 / 重试策略 / 超时控制时，必须再改一遍 QueryProductsTool，容易遗漏。

**根因：** 构造函数写死 `this.restTemplate = new RestTemplate()`，完全不走 Spring 容器注入。

**修改：** 加 `@RequiredArgsConstructor`，用构造器注入 final field，与 Spring 约定的 Bean 注入方式一致。

---

### 6. MySQL 密码明文硬编码 (P0-2-4)

**现象：** 项目推送远程仓库后，所有协作者都能看到数据库密码明文。

**不解决的影响：** 密码 `123456` 写入 Git 历史无法抹除。一旦仓库公开（目前是 private，但不能假设永远如此），数据库存在被外部连接的风险。即使不公开，团队成员共用同一明文密码也不是安全实践。

**根因：** 5 个 application.yml 的 `datasource.password` 字段直接写 `123456`。

**修改：** 全部改为 `${DB_PASSWORD:123456}`，保留 123456 作为开发环境默认值，生产环境通过环境变量注入真实密码。
- 涉及文件：cultural-service（7004）、user-service（7005）、goods × 2（7001）、order（7002）

---

### 7. 双数据源统一 + 死代码清理 (P1-2-1)

**现象：** 构件信息维护在 `config.js` 和 `bridgeData.js` 两处，ID 命名不一致（`main_arch` vs `arch`），维护者不确定该信哪个。

**不解决的影响：** 引入新构件或修改热点映射时，两处必须同步修改，漏改一处就导致"点击热点 → 找不到构件 → 报错"。bridgeData.js 中 50% 的导出无人引用（AI_CONTENT、PRODUCTS、HOTSPOTS 等），却持续被 Vite 打包，徒增产物体积。

**根因：** 早期快速迭代时累积了重复定义和废弃代码。

**修改：**
- `bridgeData.js`：精简为仅保留 ProfilePage 使用的 `ORDERS` 和 `ITINERARY_INIT`，删除所有死导出
- `AiPanoramaPage.jsx`、`HomePage.jsx`：移除死导入
- `config.js`：移除 `PANORAMA_IMAGE`（PanoramaViewer 根本不读此字段）
- `hotspots.js`：修复重复 JSDoc 注释块

---

**验证结果：** 前端 `vite build` ✅ 通过（585 modules, 6.78s），后端 `ai-guide-backend` `mvn compile` ✅ 通过。其他 YAML 修改不涉及编译。

---

## [第二批 P1 修复：商品图、个人信息保存、构建体积等 7 项] - 2026-07-22

**背景：** 第一批全局问题修复后，继续处理体检报告中的 P1 重要级问题，涉及功能完善、体验优化、安全加固和代码整洁。

---

### 1. 商品图本地化 — 替换 Unsplash 占位图 (P1-2.5)

**现象：** 文创商店展示的 12 件商品图片全部来自 Unsplash CDN 占位图（如茶壶、树木等与赵州桥完全无关的图片），而 `public/assets/` 下已有 15 张赵州桥真实商品图（冰箱贴、折扇、梨文化特产等）未被使用。

**不解决的影响：** 用户浏览文创商店时看到的是抽象占位图而不是真实商品照片，降低购买意愿。真实商品图白白存放在 `public/` 中徒增体积。

**根因：** `StorePage.jsx` 从后端获取商品列表后，`imageUrl` 为空时直接回退到 hardcoded Unsplash URL，从未尝试匹配本地图片。

**修改：**
- 在 `StorePage.jsx` 新增 `LOCAL_IMAGE_MAP` 常量表，按商品名称关键词（如"冰箱贴"→"赵州桥冰箱贴.jpg"）建立映射
- API 响应处理时，图片优先级：`后端 imageUrl` > `matchLocalImage(p.name)` > `Unsplash fallback`
- 覆盖 12 类商品关键词映射，未匹配的仍用 Unsplash 占位图兜底

---

### 2. 第三方登录/忘记密码按钮无反馈 (P1-2.6)

**现象：** QQ 登录、微信登录、忘记密码 5 个按钮点击后完全无反应，用户会认为页面出 bug 了。

**不解决的影响：** 每个首次访问登录页的用户都可能点击这些按钮然后困惑，产生负面体验。功能明明未实现，却以可用状态呈现，是不诚实的设计。

**根因：** 这些 `button` 元素没有 `onClick` 处理函数。

**修改：** 为 5 个按钮统一绑定 `handleNotImplemented(msg)` → 点击后在登录页顶部红色错误区域显示"功能开发中，敬请期待"提示，明确告知用户该功能未实现。

---

### 3. 个人信息保存不调后端 API (P1-2.7)

**现象：** 在"个人信息"标签页中修改姓名、邮箱、电话后点击"保存修改"，页面闪现"已保存"但刷新后所有编辑内容丢失。

**不解决的影响：** 用户以为信息已永久保存，下次回来发现全部丢失，质疑系统可靠性。每次编辑后必须手动刷新或重新输入才能看到真实状态。

**根因：** `handleSave` 只做了 `setSaved(true) + setTimeout(setSaved(false), 2000)` 的本地动画，未调用 `userUpdate()` API。

**修改：**
- 导入 `userUpdate` API
- `handleSave` 改为 `async`，检查 `user.id` 存在后调用 `userUpdate(id, {nickname, email, phone})`
- 成功时显示"已保存"提示（2s），失败时显示红色错误消息
- 追加 `.profile-save-error` CSS 样式

---

### 4. 消息列表用 index 做 key (P1-2.8)

**现象：** AI 聊天消息列表使用 `messages.map((msg, i) => ... key={i} ...)`，当 SSE 分批更新消息内容时，React 通过 key 对比后发现 key 不变（index 始终为 0,1,2...），复用已有 DOM 节点。

**不解决的影响：** 消息内容更新时 DOM 节点复用导致文本错位，工具卡片闪烁，语音朗读的"朗读当前消息"按钮绑定到错误的 `i`。SSE 流式传输时新增消息可能导致已有消息内容因 DOM 复用偏移而错乱。

**根因：** `key={i}`，React 无法区分哪条消息被修改、哪条是新增的。

**修改：**
- 创建消息时分配 `id: crypto.randomUUID()`
- `key={i}` → `key={msg.id}`
- 保留 `i` 参数仅用于"是否是最后一条消息"判断，不做 key

---

### 5. 构建产物体积优化 (P1-2.10)

**现象：** `vite build` 生成的 `dist/` 目录高达 521MB，几乎无法部署到 Vercel/Hosting 平台。用户首次加载需下载数百 MB。

**不解决的影响：** 部署无法进行（Vercel 免费版限制 1GB，但上传 521MB 需要数十分钟）。用户访问时需下载数百 MB 静态资源，首屏加载分钟级甚至超时。

**根因：** `public/panoramas_test-生成的有问题不要使用/` 下的 14 套全景测试图（42 个文件，共 501MB）被 Vite 原样复制到 `dist/`。该目录名已标注"有问题不要使用"，且无任何源码引用。

**修改：** 将整个目录移出 `public/` 到项目根 `panoramas_test-archive/`，保留备份。
- 改前：dist = ~521 MB（其中 501 MB 是无用的测试全景图）
- 改后：dist ≈ 19 MB（仅含 assets、images、构建特写、panoramas 等实际使用的资源）
- `构建特写/`（856KB）保留不动，因为后端 DocumentLoader 的 imageUrl 中引用了

---

### 6. 全景纹理 wrapS 参数缺失 (P1-2.2)

**现象：** 全景图水平左右边缘有可见的明暗接缝线，破坏了 360° 沉浸感。

**不解决的影响：** 全景场景的专业感打折，用户看到明显的纹理边界拼缝。等距柱状投影图左右边缘（phi=0/2π 衔接处）本应是连续画面，因默认 wrap 模式产生 1 像素宽的接缝。

**根因：** `PanoramaSphere` 加载 `TextureLoader` 后未设置 `texture.wrapS = THREE.RepeatWrapping`，Three.js 默认 `ClampToEdgeWrapping`，边缘像素拉伸产生接缝。

**修改：** 在 `TextureLoader` 回调中添加：
```js
texture.wrapS = THREE.RepeatWrapping;    // 水平重复，消除左右接缝
texture.wrapT = THREE.ClampToEdgeWrapping; // 垂直夹紧
```

---

### 7. SSE 线程池无上限 (P1-2.3)

**现象：** 在高并发场景下（如 50+ 用户同时提问），后端线程数无限增长。

**不解决的影响：** `Executors.newCachedThreadPool()` 为每个新请求创建线程，无上限。当并发请求数超过系统资源时，线程耗尽导致 OOM，整个后端服务崩溃。

**根因：** `AiGuideController.java` 中 `sseExecutor = Executors.newCachedThreadPool()`。

**修改：** 替换为 `Executors.newFixedThreadPool(8)`，限制最大 8 个 SSE 处理线程，超出请求排队等待。

---

**验证结果：** 前端 `vite build` ✅ 通过（~372ms），后端 `ai-guide-backend` `mvn compile` ✅ 通过。dist 体积从 521MB 降至约 19MB。

---

## [第三批 P2 修复：Error Boundary、代码分割、CORS 收紧等 7 项] - 2026-07-22

**背景：** 前两批修复了 14 项 P0/P1 级问题后，继续处理 P2 建议级。偏重代码质
量、安全加固、体验微调和构建优化。

---

### 1. Error Boundary 全局包裹 (P2-3.2)

**现象：** 任何一个 React 组件在渲染过程中抛出 JS 错误（如网络加载失败、
undefined 属性访问），整个页面白屏，用户只能手动刷新。

**不解决的影响：** 白屏是前端最差的用户体验状态——用户不知道发生了什么，
无法恢复。AI 聊天、全景场景等复杂组件最容易出错，一旦崩溃整个 app 不可用。

**根因：** 没有 Error Boundary 包裹任何页面层级的组件。

**修改：**
- 新建 `src/components/ErrorBoundary.jsx`，基于 `React.Component` 实现
  `getDerivedStateFromError`，错误时显示友好提示 + 刷新按钮
- `App.jsx` 中 `<main>` 内用 `<ErrorBoundary>` 包裹 `renderPage()`
- 追加 `.error-boundary` CSS 样式

---

### 2. Three.js 代码分割 (P2-3.1)

**现象：** 所有页面的 JS 打包为单一 chunk（1,147kB），用户访问首页也需要
下载完整的 Three.js 运行时。

**不解决的影响：** 首屏加载时间多 ~2-3s（含 Three.js 解析编译）。用户只
想看首页/商店，却被迫下载全景渲染引擎。

**根因：** Vite 默认将全部 import 打包到一个 chunk。

**修改：**
- `vite.config.js` 配置 `build.rolldownOptions.output.manualChunks`，
  将 `three`、`@react-three/fiber`、`@react-three/drei` 拆分为独立
  `three-vendor` chunk
- 改前：`dist/assets/index.js` = 1,147 kB
- 改后：`dist/assets/index.js` = 54 kB，`three-vendor.js` = 1,094 kB（懒加载）

---

### 3. 首页按钮导航区分 (P2-3.6)

**现象：** Hero 区域两个按钮"了解历史"和"虚拟游览"点击后都跳转到 `setPage('ai')`，
没有任何区别。

**不解决的影响：** 用户点了"了解历史"进入全景页后要再手动输入"请介绍赵州桥
历史"才能达到预期，多了一步操作。两个按钮毫无区分是无意义的设计。

**根因：** 当初写死了相同导航目标。

**修改：**
- "了解历史" → 滚动到当前页的 `#history-section`（页面已存在的隋代历史介绍段）
- "虚拟游览" → 进入 AI 全景页 `setPage('ai')`
- 在历史介绍 `<section>` 添加 `id="history-section"`
- 清理残留的死导入注释

---

### 4. MarkdownRenderer key 用 Math.random() (P2-2.9)

**现象：** AI 回答中如果包含 Markdown 表格，滚动过程中表格区域闪烁/重置。

**不解决的影响：** 每次 React re-render 时 `Math.random()` 生成新 key，
表格 DOM 被卸载再挂载，滚动位置丢失，内容闪烁。在 SSE 流式更新时尤其明显。

**根因：** `parseTableLines` 返回的 `<div>` 使用 `key={Math.random()}`。

**修改：** key 改用表格首行前 30 字符 `lines[0]?.slice(0, 30)`，稳定的
内容标识符。

---

### 5. 离线检测 + 全局提示 (P2-3.5)

**现象：** 后端服务未启动时，前端所有 API 调用静默失败。用户点击"AI 导游"
后聊天面板一直显示"思考中..."无反馈，或商店页面显示空白。

**不解决的影响：** 用户不清楚是后端没启动还是自己的网络问题，产生困惑。
调试时需要手动打开浏览器开发者工具看 Network 面板才能判断后端状态。

**根因：** 前端从不检测后端健康状态。

**修改：**
- `App.jsx` 增加 `isOffline` 状态
- `useEffect` 启动时 + 每 60 秒调用 `checkHealth()` API
- 后端不可达时在页面顶部固定红色提示条："后端服务暂不可用——AI 导游无法回答，
  商店和订单数据可能显示异常"
- 追加 `.offline-banner` CSS

---

### 6. CORS 收紧 (P2-3.8)

**现象：** `CorsConfig.java` 中 `addAllowedOriginPattern("*")` + `setAllowCredentials(true)`，
允许任意来源跨域访问 API。

**不解决的影响：** 任意第三方网站可以通过浏览器发起跨域请求到此后端 API。
虽然仍有 URL 路径和参数条件，但 CORS 作为安全防线不能完全放开。

**根因：** 开发时期为了方便测试全部放开了。

**修改：** 收紧为白名单模式：
```java
config.setAllowedOriginPatterns(List.of(
    "http://localhost:*",
    "http://127.0.0.1:*",
    "https://*.zhaozhoubridge.com"
));
```
同时显式声明允许的 HTTP Method 列表。

---

### 7. Spring gzip 压缩 (P2-3.10)

**现象：** AI 回答的 JSON 响应（通常 1-5KB）、商品列表数据（10-50KB）等
以未压缩的明文传输。

**不解决的影响：** 网络传输量是压缩后的 5-10 倍，移动端用户流量浪费。

**根因：** `application.yml` 未设置 `server.compression.enabled`。

**修改：**
- `ai-guide-backend/application.yml`：添加 `server.compression.enabled: true`，
  覆盖 `text/html`、`application/json` 等 MIME 类型
- `cultural-service/application.yml`：同样添加 gzip 压缩配置

---

**验证结果：** 前端 `vite build` ✅ 通过，后端 `ai-guide-backend` `mvn compile` ✅ 通过。
主 JS chunk 从 1,147kB 降至 54kB。CORS 配置编译验证通过。

---

## [热点点击无反应，Html 覆盖层阻断 Three.js 射线检测] - 2026-07-20

**遇到的状况：** 点击 3D 全景场景中的热点标记球体，`onClick` 回调未触发。

**原因分析：**
- `HotspotMarker` 组件使用 `<Html>` 渲染名称标签。
- `<Html>` 创建的 DOM 元素覆盖在 Three.js Canvas 之上，虽然内部 `<div>` 设置了 `pointerEvents: 'none'`，但 `<Html>` 组件的外层容器 div 默认 `pointerEvents: 'auto'`，拦截了所有鼠标事件。
- Three.js 的 `raycaster` 无法穿透 DOM 覆盖层检测到球体网格。

**考虑的方案：**
- 方案A：给 `<Html>` 组件加 `style={{ pointerEvents: 'none' }}` 让点击穿透 —— 但部分浏览器可能不生效。
- 方案B：给 `<Html>` 本身绑定 `onClick` 处理，点击文字标签也能触发。

**最终解决方案：**
采用方案B，在 `<Html>` 上直接绑定 `onClick` 和 `style={{ pointerEvents: 'auto', cursor: 'pointer' }}`，同时保持内部 `<div>` 的 `pointerEvents: 'none'`，确保点击球体和点击文字标签都能触发回调。

---

## [SSE 完成后的 error 事件竞态导致 UI 重置] - 2026-07-20

**遇到的状况：** SSE 流式回答完成后，UI 突然显示"连接异常"错误状态。

**原因分析：**
- 后端调用了 `emitter.complete()` 正常关闭连接。
- 浏览器 EventSource 在连接关闭后也会触发 `error` 事件。
- `error` 事件回调里调用了 `callbacks.onError?.()`，擦除了已收到的正常回答内容。

**考虑的方案：**
- 方案A：在 `done` 事件回调中设标志，`error` 事件检测标志后跳过。
- 方案B：`error` 事件中不自动 `cleanup()`，交给 `done` 事件处理。

**最终解决方案：**
方案A。在 `createSseConnection` 中增加 `doneReceived` 标志，`done` 事件触发时标记为 true，`error` 事件中检查该标志，若已 done 则静默跳过。

---

## [第二次点击热点不自动提问] - 2026-07-20

**遇到的状况：** 第一次点击热点正常提问，第二次点击不同热点时没有任何反应。

**原因分析：**
- `AiChatPanel` 的 `useEffect` 中判断 `messages.length === 0` 作为自动发送条件。
- 第二次点击时已有历史消息，条件不满足。
- React 不会因 `initialComponent` 变化而重新执行整段逻辑。

**考虑的方案：**
- 方案A：递增 `key` 强制 `AiChatPanel` 全新挂载。
- 方案B：在父组件中直接调用 AI 接口，不依赖子组件的初始化逻辑。

**最终解决方案：**
方案A。在 `App.jsx` 中维护 `chatKey` 状态，每次点击热点时 `setChatKey(k => k + 1)`，`AiChatPanel` 使用 `key={chatKey}` 强制重新挂载。

---

## [坐标捕获工具 Space 捕获同一坐标] - 2026-07-20

**遇到的状况：** 按 Space 连续捕获多个不同视角的坐标，但所有捕获结果都是同一个值。

**原因分析：**
- `CoordTracker` 中 `useEffect` 的依赖数组写成了 `[current]`。
- `current` 每帧都在变化，导致 `useEffect` 每帧重新注册 keydown 事件。
- 每个新监听器创建时闭包捕获的 `current` 是注册瞬间的值，但事件队列中旧的监听器积累。
- 用户按 Space 时触发的是最近注册的监听器，读到刚更新的值，看起来所有捕获都是同一值。

**考虑的方案：**
- 方案A：改用 ref 存储最新坐标，监听器通过 ref 读取，`useEffect` 依赖为 `[]`。
- 方案B：在全局捕获 keydown，直接读取 ref。

**最终解决方案：**
方案A。增加 `currentRef` 和 `capturedRef`，`useFrame` 每帧同时更新 state（UI 展示）和 ref（监听器读取）。`useEffect` 依赖改为 `[]`，只在挂载注册一次。

---

## [坐标追踪器计算的是相机背后而非视角中心] - 2026-07-20

**遇到的状况：** 用十字准星对准构件捕获的坐标，放置热点后出现在画面正对面。

**原因分析：**
- 坐标计算直接取了 `camera.position` 的方向向量。
- 相机在 `(0, 0, 5)`，归一化后是 `(0, 0, 1)`。
- 但全景球体的视角中心点在 `(0, 0, -10)`，方向向量应为 `(0, 0, -1)`。
- 需要取反 `-normalize(camera.position)` 才能得到"看向的方向"。

**最终解决方案：**
在 `useFrame` 中计算时将 `pos.x/y/z` 取反：
```js
const nx = -pos.x / len, ny = -pos.y / len, nz = -pos.z / len;
```

---

## [SSE 内容未渲染 — React 批处理 + ref 竞态导致内容被清空] - 2026-07-20

**遇到的状况：** 点击热点后，网络请求正常返回 SSE 事件（tool_start → token → done），但 UI 消息列表中 AI 回答内容始终为空（只显示 🏛️ 头像）。

**原因分析：**
- `onToken` 回调中：`streamingContentRef.current += data` → `setMessages(callback)`
- `onDone` 回调中：**`streamingContentRef.current = ''`**（清空）
- React 18 的自动批处理（Automatic Batching）让 `setMessages` 的 `updater` 函数**延迟执行**
- 在批处理刷新前，`onDone` 已经执行完毕并将 ref 清空
- 所以 `setMessages(prev => { last.content = streamingContentRef.current })` 读到的是空字符串

**涉及的代码：**
```js
// ❌ 错误：setState callback 执行时 ref 已被 onDone 清空
onToken: (data) => {
  streamingContentRef.current += data;
  setMessages(prev => { last.content = streamingContentRef.current });  // ← 读到 ''
}
onDone: () => {
  streamingContentRef.current = '';  // ← 先执行了
}
```

**最终解决方案：**
在 `setMessages` 之前将 `streamingContentRef.current` 捕获到**局部变量**：
```js
// ✅ 正确：局部变量不受后续 onDone 影响
onToken: (data) => {
  streamingContentRef.current += data;
  const content = streamingContentRef.current;  // ★ 提前捕获
  setMessages(prev => { last.content = content; });
}
```

**教训：** 在 React 18+ 中，`setState` 的 updater 函数是**延迟执行**的。不要在 updater 中读取 ref 值——ref 可能在批处理刷新前被其他回调修改。

---

## [Html 标签点击不触发 — 外层 pointerEvents 拦截 + Html onClick 不是 DOM 事件] - 2026-07-20

**遇到的状况：** 点击全景图 3D 场景中的热点文字标签（`<Html>` 组件），没有触发 `onHotspotClick` 回调，点击球体本体的 raycasting 也被拦截。

**原因分析：**
- `<Html distanceFactor={3.5}>` 的**外层容器**默认 `pointerEvents: 'auto'`，拦截了所有鼠标事件
- Three.js 的 raycaster 无法穿透 DOM 覆盖层检测到球体 mesh
- `<Html>` 组件接收的 `onClick` 是 R3F 的 JSX prop，**不等于** DOM `onclick` 事件
- 所以点击既没有触发 Three.js raycast，也没有触发 DOM click 回调

**考虑的方案：**
- 方案A：用 `zIndex` 控制，但 drei 的 Html 组件定位复杂
- 方案B：外层 `pointerEvents: 'none'` 穿透，内层 div `pointerEvents: 'auto'` + DOM onClick

**最终解决方案：**
方案B。`<Html>` 外容器设置 `pointerEvents: 'none'` 让点击穿透到 Canvas，内层 `<div>` 保留 `pointerEvents: 'auto'` 和原生的 `onClick` 事件处理：
- Html: `<Html style={{ pointerEvents: 'none' }}>`
- Inner div: `<div style={{ pointerEvents: 'auto', cursor: 'pointer' }} onClick={...}>`

---

## [回滚：多场景全景切换 + 全景图方向标定失败] - 2026-07-22

**背景：** 尝试为项目引入多场景全景切换（14 张实景全景图 + 缩略图面板 + 热点分组），同时尝试用 krpano 导出的 6 个立方体面缝合等距图替代旧版占位图。最终因方向标定反复失败而回滚。

**尝试的工作：**
1. 多场景框架——`config.js` 加 `SCENES`、`hotspots.js` 改按场景分组、`PanoramaViewer` 加 `sceneId` 驱动、`AiPanoramaPage` 加缩略图面板
2. `cube_to_equi.py`——将 6 个立方体面拼合为等距柱状投影（双线性插值消除接缝）
3. `cubemap-test.html`——测试 Three.js 的 CubeTexture 渲染方案
4. 顺序测试了 cubemap 4 种面序 → 等距缝合 5 次版本 → 回滚

**失败原因（核心）：**
1. **krpano 图片标签与实际内容不一致**：`"上_u.png"` 实际包含的是地面图像，`"下_d.png"` 实际包含的是天空图像。文件名方向标注不可信赖。
2. **等距投影数学公式与 Three.js 的 `equirect_frag` 不匹配**：stitcher 的 `phi = 2πx/w - π` 映射与 Three.js 的 `u = atan(-z, x)/2π + 0.5` 存在 90° 偏移，导致生成的等距图方向错位。
3. **反复纠偏仍未收敛**：先后 5 次缝合尝试（互换文件映射、调整 phi 偏移），每次纠正一部分方向又出现新的错误，没有建立可靠的标定验证流程。
4. **cubemap 面边界曝光不一致**：6 张独立照片曝光/白平衡不同，边缘无法完美对齐。

**教训：**
- 不要信赖 krpano 导出文件的文件名方向标注，必须以实际图像内容为准
- 自定义等距缝合器的方向公式必须对齐 Three.js 的 shader 实现，需用已知正确的参考图逐像素验证
- 在全景方向标定流程建立前，不应引入需要重新缝合的新全景图
- 快速验证全景方向的有效手段：用像素分析工具（天空/地面亮度比、水平分段颜色特征）对比参考图

**当前状态：** 代码回滚到单场景版本。`feature/multi-scene-panorama` 分支保留以供参考。`public/panoramas_test/` 下的 14 张等距图保留但未接入。

---

---
## [user-service 未启动导致登录报网络错误] - 2026-07-22

**现象：** 用户"晓歌"在登录页输入账号密码后点击登录，页面顶部显示红色错误提示"网络错误，请检查后端服务"。

**不解决的影响：** 用户无法登录，所有需要登录的功能（个人主页、个人信息保存、订单查看等）完全不可用。系统看起来像崩溃了一样。

**根因：** 联调启动时只启动了 Eureka + ai-guide-backend，`user-service`（端口 7005）没有启动。浏览器发送 `POST /api/user/login` → Vite proxy 代理到 `localhost:7005` → 连接被拒绝（ECONNREFUSED）→ 前端 catch 到网络异常并显示"网络错误"。

**修改：** 确认 user-service 的 jar 已编译存在（`target/user-service-1.0.0.jar`），通过 `java -jar` 启动即可：
```bash
cd backend/user-service && java -jar target/user-service-1.0.0.jar
```

**验证：** `POST /api/user/login` 返回 `{"success":true,"data":{"id":118,"username":"晓歌",...}}`，包含完整用户信息。

---

## [头像不显示 — ngrok 隧道断开 + 头像 URL 指向外部 ngrok 地址] - 2026-07-22

**现象：** 用户"晓歌"登录成功进入个人主页后，头像区域为空白/默认占位。浏览器控制台显示图片加载 404。

**不解决的影响：** 用户页面上头像缺失是最显眼的视觉 bug，给用户的印象是系统未完成。个人主页缺乏头像使个人身份识别体验感差。

**根因：** 数据库中 `user.avatar_url` 存储的是旧 ngrok 隧道地址 `https://vbrt5eemmz6k.ngrok.xiaomiqiu123.top/user-service/avatars/2e701b5f-....jpg`。该 ngrok 隧道已断开（域名已无法解析或拒绝连接）。头像文件实际存在于 2.0 项目目录 `backend/uploads/avatars/2e701b5f-....jpg`，但 3.0 项目的 `user-service/uploads/avatars/` 下没有该文件。

**修改：**
1. 将 2.0 项目中的头像文件复制到 3.0：`cp backend/uploads/avatars/2e701b5f-*.jpg backend/user-service/uploads/avatars/`
2. 重启 user-service，确保 `cd backend/user-service && java -jar ...` 从正确工作目录启动，使 `file:./uploads/avatars/` 静态资源映射生效
3. 更新数据库 URL：
```sql
UPDATE user SET avatar_url = 'http://localhost:7005/user-service/avatars/2e701b5f-....jpg' WHERE id = 118;
```

**教训：** 之前部署时 ngrok 隧道 URL 被写入了数据库作为永久头像地址，该地址在 ngrok 断开后即不可用。本地开发时头像地址应当使用 `http://localhost:{port}` 格式，部署时再通过环境变量或配置中心注入实际域名。

---

## [AI 科普聊天面板用户头像未同步替换] - 2026-07-22

**现象：** 登录后在 AI 聊天面板中发送消息，用户头像一直显示为 `userRound` 图标（一个小人轮廓），而不是用户的真实头像。

**不解决的影响：** 登录与否、是谁说话在聊天中无法通过头像直观区分。用户明明上传了头像（在个人主页可见），在 AI 聊天中却看不到，体验断裂和不一致。

**根因：** `AiChatPanel.jsx` 第 293 行写死了用户头像：
```jsx
{msg.role === 'user' ? <Icon name="userRound" size={16} /> : <Icon name="bridge" size={16} />}
```
`AiChatPanel` 组件没有接收 `user` prop，无法获取用户的头像 URL。

**修改（涉及 4 个文件）：**
1. `App.jsx`：传 `user={user}` 给 `<AiPanoramaPage>`
2. `AiPanoramaPage.jsx`：接收 `user` prop，透传给 `<AiChatPanel user={user}>`
3. `AiChatPanel.jsx`：接收 `user` prop；改为有头像时显示 `<img src={user.avatarUrl}>`，无头像时回退 `userRound` 图标
4. `App.css`：增加 `.chat-user-avatar` 样式（全尺寸撑满圆形容器 + `object-fit: cover`）
```css
.chat-user-avatar { width: 100%; height: 100%; object-fit: cover; display: block; }
```

**验证：** `vite build` ✅ 通过（468ms），增量 CSS 39.17kB → 39.25kB 仅 +0.08kB。

---

**遇到的状况：** `vite build` 时提示 `index.js > 500 kB after minification`。

**原因分析：**
- Three.js 和相关库（@react-three/fiber, @react-three/drei）体积较大。
- Vite 默认将所有代码打包为一个 chunk。

**当前处理：**
已知问题，尚未处理。后续可考虑：
- 使用 `dynamic import()` 懒加载 Three.js。
- 配置 `build.rollupOptions.output.manualChunks` 将 Three.js 拆分为独立 chunk。
