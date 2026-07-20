package com.zhaozhoubridge.aiguide.controller;

import com.zhaozhoubridge.aiguide.dto.ExplainRequest;
import com.zhaozhoubridge.aiguide.dto.ExplainResponse;
import com.zhaozhoubridge.aiguide.service.AiGuideService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

/**
 * AI讲解控制器 - 提供给微信小程序调用的API
 */
@Slf4j
@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiGuideController {

    private final AiGuideService aiGuideService;

    /**
     * AI讲解接口
     * 
     * 请求示例：
     * POST /api/ai/explain
     * {
     *   "componentName": "主拱",
     *   "question": "主拱为什么能承受这么大的重量？",
     *   "sessionId": "xxx"  // 可选，多轮对话时传入
     * }
     */
    @PostMapping("/explain")
    public ExplainResponse explain(@RequestBody ExplainRequest request) {
        log.info("收到AI讲解请求: componentName={}, question={}", 
                request.getComponentName(), request.getQuestion());

        // 参数校验
        if (request.getComponentName() == null && request.getQuestion() == null) {
            return ExplainResponse.fail("请提供构件名称或提问内容");
        }

        // 生成或复用会话ID
        String sessionId = request.getSessionId();
        if (sessionId == null || sessionId.isBlank()) {
            sessionId = UUID.randomUUID().toString();
        }

        try {
            String content = aiGuideService.explain(
                    request.getComponentName(),
                    request.getQuestion(),
                    sessionId
            );
            return ExplainResponse.ok(content, sessionId, request.getComponentName());
        } catch (Exception e) {
            log.error("AI讲解异常", e);
            return ExplainResponse.fail("AI讲解服务异常: " + e.getMessage());
        }
    }

    /**
     * 清除会话（开始新的讲解）
     * 
     * DELETE /api/ai/session/{sessionId}
     */
    @DeleteMapping("/session/{sessionId}")
    public ExplainResponse clearSession(@PathVariable String sessionId) {
        aiGuideService.clearSession(sessionId);
        return ExplainResponse.ok("会话已清除", sessionId, null);
    }

    /**
     * 健康检查接口
     */
    @GetMapping("/health")
    public String health() {
        return "OK";
    }
}
