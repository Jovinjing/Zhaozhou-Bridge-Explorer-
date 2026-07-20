package com.hzdl.order.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.Map;

/**
 * 商品微服务 Feign 客户端
 * 调用 goods-service 的门票和库存接口
 */
@FeignClient(value = "goods", fallback = GoodsFeignClientFallback.class)
public interface GoodsFeignClient {

    /**
     * 根据ID查询门票
     */
    @GetMapping("/goods/tickets/{id}")
    Map<String, Object> getTicketById(@PathVariable("id") Long id);

    /**
     * 锁定门票库存
     */
    @PostMapping("/goods/tickets/{id}/lock")
    Map<String, Object> lockStock(@PathVariable("id") Long id, @RequestParam("quantity") Integer quantity);

    /**
     * 释放门票库存
     */
    @PostMapping("/goods/tickets/{id}/unlock")
    Map<String, Object> releaseStock(@PathVariable("id") Long id, @RequestParam("quantity") Integer quantity);

    /**
     * 增加热力图计数
     */
    @PostMapping("/goods/tickets/heatmap/increment")
    Map<String, Object> incrementHeatmap(@RequestParam("date") String date,
                                          @RequestParam("timeSlot") String timeSlot,
                                          @RequestParam("count") Integer count);
}
