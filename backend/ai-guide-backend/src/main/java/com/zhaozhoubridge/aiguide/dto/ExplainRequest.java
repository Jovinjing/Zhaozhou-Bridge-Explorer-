package com.zhaozhoubridge.aiguide.dto;

import lombok.Data;

/**
 * AI讲解请求DTO
 */
@Data
public class ExplainRequest {

    /**
     * 构件名称（如"主拱"、"腹拱"、"栏板"等）
     */
    private String componentName;

    /**
     * 用户的具体问题（可选）
     */
    private String question;

    /**
     * 会话ID，用于多轮对话（可选，不传则新建会话）
     */
    private String sessionId;
}
