package com.zhaozhoubridge.aiguide.controller;

import com.zhaozhoubridge.aiguide.dto.AgentRequest;
import com.zhaozhoubridge.aiguide.dto.AgentResponse;
import com.zhaozhoubridge.aiguide.dto.ExplainRequest;
import com.zhaozhoubridge.aiguide.dto.ExplainResponse;
import com.zhaozhoubridge.aiguide.service.AiGuideService;
import com.zhaozhoubridge.aiguide.service.ZhaoZhouBridgeAgent;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.Collections;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * AI讲解控制器 - 提供微信小程序和 H5 的 API
 *
 * 接口分类：
 * - 原有接口（兼容小程序）：POST /explain, DELETE /session/{id}, GET /health
 * - 新增接口（Agent 版）：POST /agent, GET /explain/stream (SSE)
 */
@Slf4j
@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiGuideController {

    private final AiGuideService aiGuideService;
    private final ZhaoZhouBridgeAgent zhaoZhouBridgeAgent;
    private final ObjectMapper objectMapper;

    private final ExecutorService sseExecutor = Executors.newCachedThreadPool();

    /**
     * AI讲解接口（原有，兼容小程序）
     */
    @PostMapping("/explain")
    public ExplainResponse explain(@RequestBody ExplainRequest request) {
        log.info("收到AI讲解请求: componentName={}, question={}",
                request.getComponentName(), request.getQuestion());

        if (request.getComponentName() == null && request.getQuestion() == null) {
            return ExplainResponse.fail("请提供构件名称或提问内容");
        }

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
     * 清除会话（原有，兼容小程序）
     */
    @DeleteMapping("/session/{sessionId}")
    public ExplainResponse clearSession(@PathVariable String sessionId) {
        aiGuideService.clearSession(sessionId);
        return ExplainResponse.ok("会话已清除", sessionId, null);
    }

    /**
     * 健康检查（原有）
     */
    @GetMapping("/health")
    public String health() {
        return "OK";
    }

    // ======================== 新增接口 ========================

    /**
     * Agent 工具调用版接口（非流式）
     *
     * POST /api/ai/agent
     * H5 和小程序均可调用，返回完整的 JSON，包含 AI 回答
     */
    @PostMapping("/agent")
    public AgentResponse agent(@RequestBody AgentRequest request) {
        log.info("收到Agent请求: message={}, sessionId={}", request.getMessage(), request.getSessionId());

        if (request.getMessage() == null || request.getMessage().isBlank()) {
            return AgentResponse.builder()
                    .success(false)
                    .error("消息内容不能为空")
                    .build();
        }

        String sessionId = request.getSessionId();
        if (sessionId == null || sessionId.isBlank()) {
            sessionId = UUID.randomUUID().toString();
        }

        try {
            // 调用 Agent（内部自动完成工具调用循环）
            String answer = zhaoZhouBridgeAgent.chat(sessionId, request.getMessage());

            return AgentResponse.builder()
                    .success(true)
                    .content(answer)
                    .sessionId(sessionId)
                    .toolCalls(Collections.emptyList())
                    .build();

        } catch (Exception e) {
            log.error("Agent调用异常", e);
            return AgentResponse.builder()
                    .success(false)
                    .error("AI导游服务暂时不可用，请稍后重试")
                    .sessionId(sessionId)
                    .build();
        }
    }

    /**
     * SSE 流式 AI 讲解（专供 H5 前端）
     *
     * 使用非流式 Agent + 一次性推送（首版不模拟逐字延迟）
     * ⚠️ 详见设计文档 v1.2 §5.4 — 避免 Agent 调用 + 模拟推送导致 15-25s 空白等待
     *
     * 事件类型：
     *   - tool_start: 开始思考
     *   - token: AI 回答内容（一次性推送全文）
     *   - done: 流结束
     *   - error: 错误
     */
    @GetMapping(value = "/explain/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter explainStream(
            @RequestParam(required = false) String componentName,
            @RequestParam(required = false) String question,
            @RequestParam(required = false) String sessionId) {

        if (sessionId == null || sessionId.isBlank()) {
            sessionId = UUID.randomUUID().toString();
        }
        final String finalSessionId = sessionId;

        SseEmitter emitter = new SseEmitter(180_000L);
        AtomicBoolean completed = new AtomicBoolean(false);

        emitter.onCompletion(() -> completed.set(true));
        emitter.onTimeout(() -> completed.set(true));

        sseExecutor.execute(() -> {
            try {
                // 构建用户消息
                String userMessage;
                if (componentName != null && !componentName.isBlank()) {
                    userMessage = "我正在查看赵州桥的【" + componentName + "】部分。";
                    if (question != null && !question.isBlank()) {
                        userMessage += " " + question;
                    } else {
                        userMessage += " 请为游客讲解这个部分，包括它的结构特点、历史意义和有趣的故事。";
                    }
                } else if (question != null && !question.isBlank()) {
                    userMessage = question;
                } else {
                    userMessage = "请介绍一下赵州桥。";
                }

                // 发送 tool_start 事件（占位，让用户立刻看到反馈）
                if (!completed.get()) {
                    emitter.send(SseEmitter.event()
                            .name("tool_start")
                            .data("{\"status\":\"thinking\",\"message\":\"AI导游正在思考...\"}"));
                }

                // 调用非流式 Agent（内部自动完成工具调用循环）
                String answer = zhaoZhouBridgeAgent.chat(finalSessionId, userMessage);

                if (answer == null) {
                    answer = "抱歉，AI导游暂时无法回答，请稍后重试。";
                }

                // 一次性推送完整回答（首版不模拟逐字延迟）
                if (!completed.get()) {
                    emitter.send(SseEmitter.event()
                            .name("token")
                            .data(answer));
                }

                // 发送完成事件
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
}
