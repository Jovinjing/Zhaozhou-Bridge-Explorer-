package com.hzdl.order.feign;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

/**
 * 用户微服务 Feign 客户端降级处理
 * 当 user-service 不可用时，返回默认兜底数据
 */
@Slf4j
@Component
public class UserFeignClientFallback implements UserFeignClient {

    @Override
    public Map<String, Object> getAddressById(Long id) {
        log.warn("[UserFeignClientFallback] getAddressById 降级触发，addressId={}", id);
        Map<String, Object> result = new HashMap<>();
        result.put("success", false);
        result.put("error", "用户服务暂不可用，无法获取地址信息");
        return result;
    }
}
