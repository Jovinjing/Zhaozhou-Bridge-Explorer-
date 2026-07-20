package com.zhaozhoubridge.aiguide.tool;

import dev.langchain4j.agent.tool.P;
import dev.langchain4j.agent.tool.Tool;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 工具：文创商品查询
 * 调用 cultural-service API 获取在售文创产品，根据用户偏好推荐
 *
 * ⚠️ cultural-service 返回结构为 ApiResponse<Page<Product>>，
 *    产品列表位于 data.content[]，而非 data 直接为 List
 */
@Slf4j
@Component
public class QueryProductsTool {

    private final RestTemplate restTemplate;

    @Value("${ai.agent.cultural-service-url:http://localhost:7004}")
    private String culturalServiceUrl;

    public QueryProductsTool() {
        this.restTemplate = new RestTemplate();
    }

    @SuppressWarnings("unchecked")
    @Tool("查询赵州桥文创商店的商品列表，根据用户偏好推荐合适的文创产品")
    public String queryProducts(
            @P("用户的偏好或需求描述，如'便宜的钥匙扣'、'有赵州桥图案的纪念品'、'送朋友的礼物'") String preferences,
            @P("最多返回几个推荐结果，默认3个") int maxResults) {

        log.debug("queryProducts 调用: preferences={}, maxResults={}", preferences, maxResults);

        try {
            // 1. 调用 cultural-service API
            String url = culturalServiceUrl + "/api/cultural/products?page=1&pageSize=10";
            Map<String, Object> response = restTemplate.getForObject(url, Map.class);

            if (response == null || !Boolean.TRUE.equals(response.get("success"))) {
                return "抱歉，商品服务暂时不可用";
            }

            // 2. 解析嵌套结构 data -> content
            Map<String, Object> data = (Map<String, Object>) response.get("data");
            if (data == null) {
                return "暂无在售商品";
            }
            List<Map<String, Object>> products = (List<Map<String, Object>>) data.get("content");
            if (products == null || products.isEmpty()) {
                return "暂无在售商品";
            }

            // 3. 简单关键词匹配
            List<Map<String, Object>> filtered = products.stream()
                    .filter(p -> matchesPreference(p, preferences))
                    .limit(maxResults > 0 ? maxResults : 3)
                    .collect(Collectors.toList());

            if (filtered.isEmpty()) {
                String allProducts = products.stream()
                        .limit(3)
                        .map(this::formatProduct)
                        .collect(Collectors.joining("\n"));
                return "目前没有找到完全匹配的商品，以下是我们全部在售的商品：\n" + allProducts;
            }

            // 4. 格式化返回
            String result = filtered.stream()
                    .map(this::formatProduct)
                    .collect(Collectors.joining("\n"));
            return "为您找到以下推荐商品：\n" + result;

        } catch (Exception e) {
            log.error("查询商品失败", e);
            return "查询商品失败，请稍后重试";
        }
    }

    private boolean matchesPreference(Map<String, Object> product, String preferences) {
        if (preferences == null || preferences.isBlank()) return true;
        String name = (String) product.getOrDefault("name", "");
        String description = (String) product.getOrDefault("description", "");
        String combined = (name + description).toLowerCase();
        String prefLower = preferences.toLowerCase();

        String[] keywords = prefLower.split("[\\s,，、]+");
        for (String keyword : keywords) {
            if (combined.contains(keyword)) return true;
        }
        return false;
    }

    private String formatProduct(Map<String, Object> product) {
        return String.format("  • %s  ¥%.2f — %s",
                product.getOrDefault("name", "未知商品"),
                product.getOrDefault("price", 0.0),
                product.getOrDefault("description", ""));
    }
}
