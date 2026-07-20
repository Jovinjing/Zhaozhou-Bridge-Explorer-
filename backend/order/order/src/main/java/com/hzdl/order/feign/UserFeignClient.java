package com.hzdl.order.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.Map;

/**
 * 用户微服务 Feign 客户端
 * 调用 user-service 的地址接口
 */
@FeignClient(value = "user-service", fallback = UserFeignClientFallback.class)
public interface UserFeignClient {

    /**
     * 根据ID查询地址
     */
    @GetMapping("/api/user/address/{id}")
    Map<String, Object> getAddressById(@PathVariable("id") Long id);
}
