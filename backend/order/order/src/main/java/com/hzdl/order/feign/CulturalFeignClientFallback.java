package com.hzdl.order.feign;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

/**
 * 文创微服务 Feign 客户端降级处理
 * 当 cultural-service 不可用时，返回默认兜底数据
 */
@Slf4j
@Component
public class CulturalFeignClientFallback implements CulturalFeignClient {

    @Override
    public Map<String, Object> getProductById(Long id) {
        log.warn("[CulturalFeignClientFallback] getProductById 降级触发，productId={}", id);
        Map<String, Object> result = new HashMap<>();
        result.put("success", false);
        result.put("error", "文创服务暂不可用，请稍后重试");
        return result;
    }

    @Override
    public Map<String, Object> lockStock(Long id, Integer quantity) {
        log.warn("[CulturalFeignClientFallback] lockStock 降级触发，productId={}, quantity={}", id, quantity);
        Map<String, Object> result = new HashMap<>();
        result.put("success", false);
        result.put("error", "文创服务暂不可用，无法锁定库存");
        return result;
    }

    @Override
    public Map<String, Object> releaseStock(Long id, Integer quantity) {
        log.warn("[CulturalFeignClientFallback] releaseStock 降级触发，productId={}, quantity={}", id, quantity);
        Map<String, Object> result = new HashMap<>();
        result.put("success", false);
        result.put("error", "文创服务暂不可用，无法释放库存");
        return result;
    }
}
