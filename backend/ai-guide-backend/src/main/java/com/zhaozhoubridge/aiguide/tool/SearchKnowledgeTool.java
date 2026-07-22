package com.zhaozhoubridge.aiguide.tool;

import dev.langchain4j.agent.tool.P;
import dev.langchain4j.agent.tool.Tool;
import dev.langchain4j.data.embedding.Embedding;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.store.embedding.EmbeddingMatch;
import dev.langchain4j.store.embedding.EmbeddingStore;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

/**
 * 工具：向量知识检索
 * 根据用户问题在知识库中搜索最相关的赵州桥知识片段
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class SearchKnowledgeTool {

    private final EmbeddingModel embeddingModel;
    private final EmbeddingStore<TextSegment> embeddingStore;

    @Value("${ai.embedding.min-score:0.5}")
    private double minScore;

    @Tool("搜索赵州桥相关知识资料，根据用户的问题找到最相关的桥梁构件信息")
    public String searchKnowledge(
            @P("用户关于赵州桥的具体问题，如'主拱为什么能承受这么大重量'") String query) {

        log.debug("searchKnowledge 调用: query={}", query);

        // 1. 将用户问题转为 embedding
        Embedding queryEmbedding = embeddingModel.embed(query).content();

        // 2. 在 InMemoryEmbeddingStore 中检索最相关的 3 个文档片段
        List<EmbeddingMatch<TextSegment>> matches = embeddingStore.findRelevant(queryEmbedding, 3, minScore);

        if (matches.isEmpty()) {
            return "未找到相关知识，请尝试换个问法";
        }

        // 3. 返回格式化的知识文本（含图片引用）
        return matches.stream()
                .map(m -> {
                    String name = m.embedded().metadata().getString("name");
                    String text = m.embedded().text();
                    String imageUrl = m.embedded().metadata().getString("imageUrl");
                    // 如果有关联图片，在知识文本末尾加上 Markdown 图片标记
                    if (imageUrl != null && !imageUrl.isEmpty()) {
                        text += "\n\n![%s](%s)".formatted(name, imageUrl);
                    }
                    return String.format("【%s】\n%s", name, text);
                })
                .collect(Collectors.joining("\n\n---\n\n"));
    }
}
