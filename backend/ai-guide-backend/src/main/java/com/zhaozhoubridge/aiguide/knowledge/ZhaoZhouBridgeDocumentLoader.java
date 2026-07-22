package com.zhaozhoubridge.aiguide.knowledge;

import dev.langchain4j.data.document.Document;
import dev.langchain4j.data.document.Metadata;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * 赵州桥知识文档加载器
 * 将 ZhaoZhouBridgeKnowledge 中的硬编码常量拆分为结构化 Document 列表，
 * 供 EmbeddingStore 初始化使用。
 */
@Component
public class ZhaoZhouBridgeDocumentLoader {

    public List<Document> loadDocuments() {
        return List.of(
            Document.from(ZhaoZhouBridgeKnowledge.GENERAL,
                Metadata.metadata("name", "赵州桥总体介绍")
                        .put("category", "overview")
                        .put("keywords", "赵州桥,安济桥,李春,隋代,石拱桥")
                        .put("imageUrl", "/构建特写/梁思成手绘赵州桥图纸.jpg")
                        .put("order", 0)),

            Document.from(ZhaoZhouBridgeKnowledge.MAIN_ARCH,
                Metadata.metadata("name", "主拱")
                        .put("category", "structure")
                        .put("keywords", "主拱,大拱,主券,拱圈,坦弧,敞肩")
                        .put("imageUrl", "/构建特写/主拱.jpg")
                        .put("order", 1)),

            Document.from(ZhaoZhouBridgeKnowledge.SMALL_ARCH,
                Metadata.metadata("name", "腹拱")
                        .put("category", "structure")
                        .put("keywords", "腹拱,小拱,小券,敞肩")
                        .put("imageUrl", "/构建特写/敞肩拱.jpg")
                        .put("order", 2)),

            Document.from(ZhaoZhouBridgeKnowledge.PIER,
                Metadata.metadata("name", "桥台")
                        .put("category", "structure")
                        .put("keywords", "桥台,桥墩,台基,基础")
                        .put("imageUrl", "/构建特写/桥台设计图.jpg")
                        .put("order", 3)),

            Document.from(ZhaoZhouBridgeKnowledge.RAILING,
                Metadata.metadata("name", "栏板")
                        .put("category", "art")
                        .put("keywords", "栏板,栏杆,护栏,雕刻,龙")
                        .put("imageUrl", "/构建特写/栏板.jpg")
                        .put("order", 4)),

            Document.from(ZhaoZhouBridgeKnowledge.PILLAR,
                Metadata.metadata("name", "望柱")
                        .put("category", "art")
                        .put("keywords", "望柱,柱头,龙口,狮子,莲花")
                        .put("imageUrl", "/构建特写/梁柱.jpg")
                        .put("order", 5)),

            Document.from(ZhaoZhouBridgeKnowledge.ARCH_STONE,
                Metadata.metadata("name", "拱石")
                        .put("category", "structure")
                        .put("keywords", "拱石,券石,拱圈,并列砌筑,腰铁")
                        .put("imageUrl", "/构建特写/主拱.jpg")
                        .put("order", 6)),

            Document.from(ZhaoZhouBridgeKnowledge.IRON_PARTS,
                Metadata.metadata("name", "铁件")
                        .put("category", "structure")
                        .put("keywords", "铁件,腰铁,铁拉杆,银锭榫")
                        .put("imageUrl", "/构建特写/腰铁.jpg")
                        .put("order", 7)),

            Document.from(ZhaoZhouBridgeKnowledge.BRIDGE_DECK,
                Metadata.metadata("name", "桥面")
                        .put("category", "structure")
                        .put("keywords", "桥面,路面,车道,排水")
                        .put("imageUrl", "/构建特写/桥面.jpg")
                        .put("order", 8)),

            Document.from(ZhaoZhouBridgeKnowledge.FOUNDATION,
                Metadata.metadata("name", "基础")
                        .put("category", "structure")
                        .put("keywords", "基础,地基,河床,浅基础")
                        .put("imageUrl", "/构建特写/桥台设计图.jpg")
                        .put("order", 9))
        );
    }
}
