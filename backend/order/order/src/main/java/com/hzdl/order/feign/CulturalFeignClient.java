package com.hzdl.order.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.Map;

/**
 * 文创微服务 Feign 客户端
 * 调用 cultural-service 的产品和库存接口
 */
@FeignClient(value = "cultural-service", fallback = CulturalFeignClientFallback.class)
public interface CulturalFeignClient {

    /**
     * 根据ID查询文创产品
     */
    @GetMapping("/api/cultural/products/{id}")
    Map<String, Object> getProductById(@PathVariable("id") Long id);

    /**
     * 锁定文创产品库存
     */
    @PostMapping("/api/cultural/products/{id}/lock")
    Map<String, Object> lockStock(@PathVariable("id") Long id, @RequestParam("quantity") Integer quantity);

    /**
     * 释放文创产品库存
     */
    @PostMapping("/api/cultural/products/{id}/unlock")
    Map<String, Object> releaseStock(@PathVariable("id") Long id, @RequestParam("quantity") Integer quantity);
}
