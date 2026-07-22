package com.zhaozhoubridge.aiguide.config;

import com.zhaozhoubridge.aiguide.service.ZhaoZhouBridgeAgent;
import com.zhaozhoubridge.aiguide.tool.PlanRouteTool;
import com.zhaozhoubridge.aiguide.tool.QueryProductsTool;
import com.zhaozhoubridge.aiguide.tool.SearchKnowledgeTool;
import dev.langchain4j.memory.chat.MessageWindowChatMemory;
import dev.langchain4j.model.chat.ChatLanguageModel;
import dev.langchain4j.service.AiServices;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestTemplate;

/**
 * Agent 装配配置
 * 使用 LangChain4j AiServices 将 AI 模型 + 工具装配为 Agent
 */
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
                .chatMemoryProvider(memoryId -> MessageWindowChatMemory.withMaxMessages(10))
                .tools(searchTool, queryTool, routeTool)
                .build();
    }

    /**
     * RestTemplate — 供 queryProducts 工具调用 cultural-service API
     */
    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }
}
