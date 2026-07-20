package com.zhaozhoubridge.aiguide.config;

import dev.langchain4j.model.chat.ChatLanguageModel;
import dev.langchain4j.model.openai.OpenAiChatModel;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Duration;

/**
 * LangChain4j AI 模型配置
 * 支持 OpenAI、DeepSeek、通义千问等兼容 OpenAI 接口的模型
 */
@Configuration
public class AiModelConfig {

    @Value("${ai.model.base-url}")
    private String baseUrl;

    @Value("${ai.model.api-key}")
    private String apiKey;

    @Value("${ai.model.model-name}")
    private String modelName;

    @Value("${ai.model.temperature}")
    private double temperature;

    @Value("${ai.model.max-tokens}")
    private int maxTokens;

    @Value("${ai.model.timeout}")
    private int timeout;

    @Bean
    public ChatLanguageModel chatLanguageModel() {
        return OpenAiChatModel.builder()
                .baseUrl(baseUrl)
                .apiKey(apiKey)
                .modelName(modelName)
                .temperature(temperature)
                .maxTokens(maxTokens)
                .timeout(Duration.ofSeconds(timeout))
                .build();
    }
}
