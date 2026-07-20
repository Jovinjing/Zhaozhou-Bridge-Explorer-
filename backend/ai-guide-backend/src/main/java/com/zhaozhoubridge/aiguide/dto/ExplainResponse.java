package com.zhaozhoubridge.aiguide.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * AI讲解响应DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExplainResponse {

    /**
     * 是否成功
     */
    private boolean success;

    /**
     * AI讲解内容
     */
    private String content;

    /**
     * 会话ID（客户端需保存，用于后续多轮对话）
     */
    private String sessionId;

    /**
     * 构件名称
     */
    private String componentName;

    /**
     * 错误信息（失败时返回）
     */
    private String error;

    public static ExplainResponse ok(String content, String sessionId, String componentName) {
        return ExplainResponse.builder()
                .success(true)
                .content(content)
                .sessionId(sessionId)
                .componentName(componentName)
                .build();
    }

    public static ExplainResponse fail(String error) {
        return ExplainResponse.builder()
                .success(false)
                .error(error)
                .build();
    }
}
