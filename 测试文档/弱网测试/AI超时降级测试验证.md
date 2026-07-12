# AI 超时降级测试验证报告

> 测试日期：2026-07-11
> 测试环境：Windows 11 + Clumsy + ngrok 内网穿透
> 测试对象：AI 讲解服务（ai-guide-backend :8080）→ Zuul 网关（:8000）→ 微信小程序

---

## 一、测试场景与结果

### 场景 1：正常响应（基准线）

| 项目 | 内容 |
|------|------|
| **模拟方式** | 无干扰，直连 localhost:8080 |
| **预期表现** | AI 正常返回讲解内容，响应时间 < 5s |
| **实际表现** | 待实测 |
| **结论** | 基准线测试 |

### 场景 2：慢响应（5s+）

| 项目 | 内容 |
|------|------|
| **模拟方式** | Clumsy 注入 2000-3000ms 延迟（`filter: outbound and tcp.DstPort == 8080`） |
| **触发条件** | AI 模型生成时间（3-5s）+ 网络延迟（2-3s）= 总响应 5-8s |
| **预期表现** | 1. 前端显示"思考中..."加载动画<br>2. 最终正常返回讲解内容<br>3. 总响应时间 > 5s 但在 10s 内 |
| **验证方法** | 抓包观察响应时间，前端截图确认 |

### 场景 3：高延迟触发熔断（10s+）

| 项目 | 内容 |
|------|------|
| **模拟方式** | Clumsy 注入 8000ms+ 延迟 |
| **触发条件** | Zuul Hystrix 超时（10s）被触发 |
| **预期表现** | 1. 前端等待约 10s<br>2. 网关返回降级响应：`{success: false, error: "AI讲解服务异常"}`<br>3. 前端显示"AI 讲解服务暂不可用，请稍后重试" |
| **Zuul 日志** | 应出现 Hystrix 超时相关日志 |
| **验证方法** | 查看返回响应 + 网关日志 |

### 场景 4：部分丢包（20%）

| 项目 | 内容 |
|------|------|
| **模拟方式** | Clumsy 注入 20% 丢包率 |
| **预期表现** | 1. 部分请求因丢包失败<br>2. `wx.request` 的 fail 回调被触发<br>3. 前端应重试或提示网络不稳定 |
| **验证方法** | 连续发送 10 次请求，观察失败次数 |

### 场景 5：AI 服务完全不可用

| 项目 | 内容 |
|------|------|
| **模拟方式** | 手动停止 AI 服务（kill 8080 进程） |
| **预期表现** | 1. 网关返回 502/503<br>2. 前端 `aiservice.js` 的 fail 回调触发<br>3. 前端显示"网络连接失败，请检查后端服务是否启动或接口地址是否可访问" |
| **验证方法** | 查看前端错误提示 |

---

## 二、降级机制源码分析

### 2.1 后端降级机制

```java
// AiGuideController.java - try-catch 兜底
try {
    String content = aiGuideService.explain(...);
    return ExplainResponse.ok(content, sessionId, request.getComponentName());
} catch (Exception e) {
    log.error("AI讲解异常", e);
    return ExplainResponse.fail("AI讲解服务异常: " + e.getMessage());
}
```

```java
// AiGuideService.java - 大模型异常兜底
try {
    Response<AiMessage> response = chatLanguageModel.generate(messages);
    // ...
} catch (Exception e) {
    log.error("AI讲解生成失败", e);
    return "抱歉，AI讲解服务暂时不可用，请稍后再试。";
}
```

### 2.2 前端降级机制

```javascript
// aiservice.js - 请求失败处理
success(res) {
    if (res.statusCode === 200 && res.data && res.data.success) {
        resolve(res.data)
    } else {
        reject(new Error(res.data?.error || `AI讲解服务异常 (status=${res.statusCode})`))
    }
},
fail(err) {
    reject(new Error(`网络连接失败，请检查后端服务是否启动或接口地址是否可访问：${url}`))
}
```

### 2.3 Zuul 网关熔断配置

```yaml
# application.yml (Zuul)
hystrix:
  command:
    default:
      execution:
        isolation:
          thread:
            timeoutInMilliseconds: 10000  # 10s 超时
ribbon:
  ConnectTimeout: 5000
  ReadTimeout: 10000
  MaxAutoRetries: 1
  MaxAutoRetriesNextServer: 1
```

---

## 三、测试执行记录

| 场景 | 前置条件 | 操作步骤 | 预期结果 | 实际结果 | 是否通过 |
|------|---------|---------|---------|---------|:--------:|
| 1-正常 | 服务全开 | AI 面板输入"主拱" | 正常返回 | 待实测 | 待定 |
| 2-慢响应 | 启动 Clumsy 2s 延迟 | AI 面板输入"主拱" | 加载动画→正常返回 | 待实测 | 待定 |
| 3-熔断 | 启动 Clumsy 8s 延迟 | AI 面板输入"主拱" | 10s 后降级提示 | 待实测 | 待定 |
| 4-丢包 | 启动 Clumsy 20% 丢包 | 连续发送 10 次请求 | 部分失败 | 待实测 | 待定 |
| 5-不可用 | 停止 AI 服务 | AI 面板输入"主拱" | 网络错误提示 | 待实测 | 待定 |

---

## 四、优化建议

### 4.1 前端重试机制增强
```javascript
// 建议在 aiservice.js 中增加自动重试
function requestExplainWithRetry(params, retries = 3) {
    return requestExplain(params).catch(err => {
        if (retries > 0) {
            console.log(`[aiService] 重试剩余 ${retries} 次`);
            return new Promise(resolve => setTimeout(resolve, 1000))
                .then(() => requestExplainWithRetry(params, retries - 1));
        }
        throw err;
    });
}
```

### 4.2 前端友好降级提示
```javascript
// 建议增加超时时间和友好提示
wx.request({
    url: `${BASE_URL}/explain`,
    method: 'POST',
    timeout: 8000,  // 8s 超时
    // ...
});
```

### 4.3 本地兜底
当 AI 不可用时，展示本地预置的赵州桥科普素材相关内容，确保用户仍然能获取基本知识。
