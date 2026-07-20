package com.zhaozhoubridge.aiguide.config;

import com.zhaozhoubridge.aiguide.knowledge.ZhaoZhouBridgeDocumentLoader;
import dev.langchain4j.data.document.Document;
import dev.langchain4j.data.embedding.Embedding;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.model.embedding.onnx.bgesmallzh.BgeSmallZhEmbeddingModel;
import dev.langchain4j.store.embedding.EmbeddingStore;
import dev.langchain4j.store.embedding.inmemory.InMemoryEmbeddingStore;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

/**
 * Embedding 存储配置
 * 启动时将知识文档向量化存入 InMemoryEmbeddingStore
 */
@Slf4j
@Configuration
public class EmbeddingStoreConfig {

    @Value("${ai.embedding.min-score:0.5}")
    private double minScore;

    @Bean
    public EmbeddingModel embeddingModel() {
        // bge-small-zh 轻量中文 Embedding 模型，约 50MB
        return new BgeSmallZhEmbeddingModel();
    }

    @Bean
    public EmbeddingStore<TextSegment> embeddingStore(
            ZhaoZhouBridgeDocumentLoader documentLoader,
            EmbeddingModel embeddingModel) {

        InMemoryEmbeddingStore<TextSegment> store = new InMemoryEmbeddingStore<>();

        List<Document> documents = documentLoader.loadDocuments();
        List<TextSegment> segments = documents.stream()
                .map(doc -> TextSegment.from(doc.text(), doc.metadata()))
                .toList();

        // 批量 embedding 并存入
        List<Embedding> embeddings = embeddingModel.embedAll(segments).content();
        store.addAll(embeddings, segments);

        log.info("知识向量库初始化完成：共 {} 个文档片段，相似度阈值 minScore={}", documents.size(), minScore);
        return store;
    }
}
