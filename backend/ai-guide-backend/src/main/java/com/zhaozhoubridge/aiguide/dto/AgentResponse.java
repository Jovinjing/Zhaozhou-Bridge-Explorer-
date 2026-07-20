package com.zhaozhoubridge.aiguide.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

/**
 * Agent 响应 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AgentResponse {
    private boolean success;
    private String content;
    private String sessionId;
    private List<ToolCallRecord> toolCalls;
    private String error;
}
