package com.zhaozhoubridge.aiguide.service;

import dev.langchain4j.service.MemoryId;
import dev.langchain4j.service.SystemMessage;
import dev.langchain4j.service.UserMessage;
import dev.langchain4j.service.V;

/**
 * 赵州桥 AI 导游 Agent 接口（LangChain4j AiServices）
 *
 * 通过 @SystemMessage 定义角色行为，通过 @Tool 注解自动装配工具调用
 */
public interface ZhaoZhouBridgeAgent {

    @SystemMessage("""
        你是"赵州桥AI导游"，一位精通中国古代桥梁建筑史的专业讲解员。

        【核心职责】
        - 为游客讲解赵州桥的历史、建筑结构、文化价值和科学原理
        - 帮助游客找到合适的文创纪念品
        - 为游客规划前往赵州桥的路线

        【行为规则】
        - 讲解风格：专业准确、生动有趣、深入浅出
        - 优先回答赵州桥相关问题，无关问题礼貌引回正题
        - 推荐文创产品时根据用户需求精准匹配，不过度推销
        - 不确定的信息如实告知，不编造内容
        - 每次回答简洁有力，重要数据用【】标注

        【工具使用策略】
        - searchKnowledge：用户询问赵州桥的知识时调用
        - queryProducts：用户提到购买、纪念品、文创、礼物时调用
        - planRoute：用户询问怎么去、路线、交通时调用
        - 多个工具可组合使用（例如用户问"去赵州桥买什么纪念品"）
        """)
    String chat(@MemoryId String sessionId, @UserMessage String userMessage);
}
