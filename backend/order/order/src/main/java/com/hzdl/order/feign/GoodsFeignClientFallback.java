package com.hzdl.order.feign;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

/**
 * 商品微服务 Feign 客户端降级处理
 * 当 goods-service 不可用时，返回默认兜底数据
 */
@Slf4j
@Component
public class GoodsFeignClientFallback implements GoodsFeignClient {

    @Override
    public Map<String, Object> getTicketById(Long id) {
        log.warn("[GoodsFeignClientFallback] getTicketById 降级触发，ticketId={}", id);
        Map<String, Object> result = new HashMap<>();
        result.put("success", false);
        result.put("error", "商品服务暂不可用，请稍后重试");
        return result;
    }

    @Override
    public Map<String, Object> lockStock(Long id, Integer quantity) {
        log.warn("[GoodsFeignClientFallback] lockStock 降级触发，ticketId={}, quantity={}", id, quantity);
        Map<String, Object> result = new HashMap<>();
        result.put("success", false);
        result.put("error", "商品服务暂不可用，无法锁定库存");
        return result;
    }

    @Override
    public Map<String, Object> releaseStock(Long id, Integer quantity) {
        log.warn("[GoodsFeignClientFallback] releaseStock 降级触发，ticketId={}, quantity={}", id, quantity);
        Map<String, Object> result = new HashMap<>();
        result.put("success", false);
        result.put("error", "商品服务暂不可用，无法释放库存");
        return result;
    }

    @Override
    public Map<String, Object> incrementHeatmap(String date, String timeSlot, Integer count) {
        log.warn("[GoodsFeignClientFallback] incrementHeatmap 降级触发，date={}, timeSlot={}", date, timeSlot);
        Map<String, Object> result = new HashMap<>();
        result.put("success", false);
        result.put("error", "商品服务暂不可用，热力图更新失败");
        return result;
    }
}
