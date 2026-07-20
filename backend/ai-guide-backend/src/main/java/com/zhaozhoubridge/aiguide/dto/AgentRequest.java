package com.zhaozhoubridge.aiguide.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

/**
 * Agent 请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AgentRequest {
    private String message;
    private String sessionId;
}
