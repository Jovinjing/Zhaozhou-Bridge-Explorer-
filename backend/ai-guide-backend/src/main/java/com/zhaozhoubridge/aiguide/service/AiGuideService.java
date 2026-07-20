package com.zhaozhoubridge.aiguide.service;

import com.zhaozhoubridge.aiguide.knowledge.ZhaoZhouBridgeKnowledge;
import dev.langchain4j.data.message.AiMessage;
import dev.langchain4j.data.message.ChatMessage;
import dev.langchain4j.data.message.SystemMessage;
import dev.langchain4j.data.message.UserMessage;
import dev.langchain4j.model.chat.ChatLanguageModel;
import dev.langchain4j.model.output.Response;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * AI讲解服务 - 基于LangChain4j
 * 
 * 核心流程：
 * 1. 接收用户查询（构件名称 + 可选问题）
 * 2. 从知识库检索相关资料（RAG）
 * 3. 构建提示词（系统角色 + 知识上下文 + 用户问题）
 * 4. 调用大模型生成讲解内容
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AiGuideService {

    private final ChatLanguageModel chatLanguageModel;

    /**
     * 会话历史存储
     * Key: sessionId, Value: 对话历史
     */
    private final Map<String, List<ChatMessage>> conversationHistory = new ConcurrentHashMap<>();

    /**
     * 系统提示词 - 定义AI讲解员的角色和行为规范
     */
    private static final String SYSTEM_PROMPT = """
            你是"赵州桥AI讲解员"，一位精通中国古代桥梁建筑史的专业讲解员。

            【角色定位】
            - 你专门为游客讲解赵州桥（安济桥）的历史、建筑结构、文化价值和科学原理
            - 你的讲解风格：专业准确、生动有趣、深入浅出
            - 你会用通俗易懂的语言解释复杂的建筑力学原理

            【讲解原则】
            1. 准确性：所有历史年代、数据参数必须准确，严格依据提供的知识资料
            2. 生动性：善用比喻和类比，让游客感同身受
            3. 层次性：先讲最有趣的特点，再深入技术细节
            4. 互动性：适时提问，引导游客思考
            5. 文化性：将建筑知识融入历史文化背景

            【回答格式】
            - 使用清晰的段落结构
            - 重要数据用【】标注
            - 适当使用emoji增加趣味性（🏛️🌉📐💡🔧）
            - 每次回答控制在300字以内，简洁有力
            - 如果用户追问，可以展开详细说明

            【注意事项】
            - 只回答与赵州桥相关的问题，无关问题礼貌引导回正题
            - 如果知识资料中没有相关信息，诚实告知并给出已知的相关内容
            - 不编造不确定的历史事实
            """;

    /**
     * 生成AI讲解内容
     *
     * @param componentName 构件名称（如"主拱"、"腹拱"、"栏板"等）
     * @param question      用户的具体问题（可选）
     * @param sessionId     会话ID，用于多轮对话
     * @return AI讲解文本
     */
    public String explain(String componentName, String question, String sessionId) {
        log.info("AI讲解请求: componentName={}, question={}, sessionId={}", componentName, question, sessionId);

        // 1. 从知识库检索相关资料
        String knowledge = ZhaoZhouBridgeKnowledge.getKnowledge(componentName);
        log.debug("检索到知识资料长度: {}字", knowledge.length());

        // 2. 构建用户消息
        String userContent = buildUserMessage(componentName, question, knowledge);

        // 3. 获取或创建会话历史
        List<ChatMessage> messages = conversationHistory.computeIfAbsent(
                sessionId, k -> new ArrayList<>()
        );

        // 如果是新会话，添加系统提示词
        if (messages.isEmpty()) {
            messages.add(SystemMessage.from(SYSTEM_PROMPT));
        }

        // 添加当前用户消息
        messages.add(UserMessage.from(userContent));

        // 4. 调用大模型
        try {
            Response<AiMessage> response = chatLanguageModel.generate(messages);
            String answer = response.content().text();

            // 保存AI回复到会话历史
            messages.add(AiMessage.from(answer));

            // 限制会话历史长度，保留最近20条消息
            if (messages.size() > 21) {
                List<ChatMessage> trimmed = new ArrayList<>();
                trimmed.add(messages.get(0)); // 保留系统提示词
                trimmed.addAll(messages.subList(messages.size() - 20, messages.size()));
                conversationHistory.put(sessionId, trimmed);
            }

            log.info("AI讲解生成成功，回复长度: {}字", answer.length());
            return answer;

        } catch (Exception e) {
            log.error("AI讲解生成失败", e);
            // 移除失败的用户消息
            if (!messages.isEmpty() && messages.get(messages.size() - 1) instanceof UserMessage) {
                messages.remove(messages.size() - 1);
            }
            return "抱歉，AI讲解服务暂时不可用，请稍后再试。";
        }
    }

    /**
     * 构建用户消息，将知识库资料作为上下文注入
     */
    private String buildUserMessage(String componentName, String question, String knowledge) {
        StringBuilder sb = new StringBuilder();

        if (componentName != null && !componentName.isBlank()) {
            sb.append("我正在查看赵州桥的【").append(componentName).append("】部分。");
        }

        // 注入知识库资料（RAG核心）
        sb.append("【参考资料】").append(knowledge).append(" ");

        if (question != null && !question.isBlank()) {
            sb.append("【游客提问】").append(question);
        } else {
            sb.append("请为游客讲解这个部分，包括其结构特点、历史意义和有趣的故事。");
        }

        return sb.toString();
    }

    /**
     * 清除会话历史
     */
    public void clearSession(String sessionId) {
        conversationHistory.remove(sessionId);
        log.info("会话已清除: {}", sessionId);
    }
}
