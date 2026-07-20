package com.hzdl.order.service.impl;

import com.hzdl.order.entity.Order;
import com.hzdl.order.feign.CulturalFeignClient;
import com.hzdl.order.feign.GoodsFeignClient;
import com.hzdl.order.feign.UserFeignClient;
import com.hzdl.order.repository.OrderRepository;
import com.hzdl.order.service.OrderService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
@Slf4j
public class OrderServiceImpl implements OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private GoodsFeignClient goodsFeignClient;

    @Autowired
    private CulturalFeignClient culturalFeignClient;

    @Autowired
    private UserFeignClient userFeignClient;

    @Override
    public List<Order> findAll() {
        return orderRepository.findAll();
    }

    @Override
    public Order findById(Long id) {
        Optional<Order> order = orderRepository.findById(id);
        return order.orElse(null);
    }

    @Override
    public Order findByOrderNo(String orderNo) {
        Optional<Order> order = orderRepository.findByOrderNo(orderNo);
        return order.orElse(null);
    }

    @Override
    public List<Order> findByUserId(Long userId) {
        return orderRepository.findByUserIdOrderByCreateTimeDesc(userId);
    }

    // ===== 创建门票订单 =====

    @Override
    @Transactional
    public Map<String, Object> createTicketOrder(Map<String, Object> params) {
        Map<String, Object> result = new HashMap<>();
        try {
            Long userId = Long.valueOf(params.get("userId").toString());
            Long ticketId = Long.valueOf(params.get("itemId").toString());
            Integer quantity = Integer.valueOf(params.get("quantity").toString());
            String visitDate = (String) params.get("visitDate");
            String visitTimeSlot = (String) params.get("visitTimeSlot");
            String remark = (String) params.getOrDefault("remark", "");

            // 1. 查询门票信息
            Map<String, Object> ticketResp = goodsFeignClient.getTicketById(ticketId);
            if (!isSuccess(ticketResp)) {
                result.put("success", false);
                result.put("error", "门票不存在");
                return result;
            }
            Map<String, Object> ticketData = (Map<String, Object>) ticketResp.get("data");

            // 2. 锁定库存
            Map<String, Object> lockResp = goodsFeignClient.lockStock(ticketId, quantity);
            if (!isSuccess(lockResp)) {
                result.put("success", false);
                result.put("error", "门票库存不足");
                return result;
            }

            // 3. 创建订单
            BigDecimal price = new BigDecimal(ticketData.get("price").toString());
            BigDecimal totalAmount = price.multiply(BigDecimal.valueOf(quantity));

            Order order = new Order();
            order.setUserId(userId);
            order.setOrderType("ticket");
            order.setItemId(ticketId);
            order.setItemName((String) ticketData.get("name"));
            order.setQuantity(quantity);
            order.setPrice(price);
            order.setTotalAmount(totalAmount);
            order.setStatus("PENDING");
            order.setVisitDate(visitDate);
            order.setVisitTimeSlot(visitTimeSlot);
            order.setRemark(remark);
            orderRepository.save(order);

            // 4. 增加热力图计数
            try {
                goodsFeignClient.incrementHeatmap(visitDate, visitTimeSlot, quantity);
            } catch (Exception e) {
                log.warn("[orderService] 更新热力图失败: {}", e.getMessage());
            }

            log.info("[orderService] 门票订单创建成功: orderNo={}", order.getOrderNo());
            result.put("success", true);
            result.put("data", order);
        } catch (Exception e) {
            log.error("[orderService] 创建门票订单失败", e);
            result.put("success", false);
            result.put("error", "创建订单失败: " + e.getMessage());
        }
        return result;
    }

    // ===== 创建文创产品订单 =====

    @Override
    @Transactional
    public Map<String, Object> createCulturalOrder(Map<String, Object> params) {
        Map<String, Object> result = new HashMap<>();
        try {
            Long userId = Long.valueOf(params.get("userId").toString());
            Long productId = Long.valueOf(params.get("itemId").toString());
            Integer quantity = Integer.valueOf(params.get("quantity").toString());
            Long addressId = params.get("addressId") != null ? Long.valueOf(params.get("addressId").toString()) : null;
            String remark = (String) params.getOrDefault("remark", "");

            // 1. 查询文创产品信息
            Map<String, Object> productResp = culturalFeignClient.getProductById(productId);
            if (!isSuccess(productResp)) {
                result.put("success", false);
                result.put("error", "文创产品不存在");
                return result;
            }
            Map<String, Object> productData = (Map<String, Object>) productResp.get("data");

            // 2. 锁定库存
            Map<String, Object> lockResp = culturalFeignClient.lockStock(productId, quantity);
            if (!isSuccess(lockResp)) {
                result.put("success", false);
                result.put("error", "文创产品库存不足");
                return result;
            }

            // 3. 创建订单
            BigDecimal price = new BigDecimal(productData.get("price").toString());
            BigDecimal totalAmount = price.multiply(BigDecimal.valueOf(quantity));

            Order order = new Order();
            order.setUserId(userId);
            order.setOrderType("cultural");
            order.setItemId(productId);
            order.setItemName((String) productData.get("name"));
            order.setQuantity(quantity);
            order.setPrice(price);
            order.setTotalAmount(totalAmount);
            order.setStatus("PENDING");
            order.setAddressId(addressId);
            order.setRemark(remark);
            orderRepository.save(order);

            log.info("[orderService] 文创订单创建成功: orderNo={}", order.getOrderNo());
            result.put("success", true);
            result.put("data", order);
        } catch (Exception e) {
            log.error("[orderService] 创建文创订单失败", e);
            result.put("success", false);
            result.put("error", "创建订单失败: " + e.getMessage());
        }
        return result;
    }

    // ===== 支付回调 =====

    @Override
    @Transactional
    public Map<String, Object> payOrder(String orderNo, String payMethod) {
        Map<String, Object> result = new HashMap<>();
        try {
            Order order = orderRepository.findByOrderNo(orderNo).orElse(null);
            if (order == null) {
                result.put("success", false);
                result.put("error", "订单不存在");
                return result;
            }
            if (!"PENDING".equals(order.getStatus())) {
                result.put("success", false);
                result.put("error", "订单状态不正确，当前状态: " + order.getStatus());
                return result;
            }

            order.setStatus("PAID");
            order.setPayTime(LocalDateTime.now());
            order.setPayMethod(payMethod);
            orderRepository.save(order);

            log.info("[orderService] 订单支付成功: orderNo={}", orderNo);
            result.put("success", true);
            result.put("data", order);
        } catch (Exception e) {
            log.error("[orderService] 支付回调处理失败", e);
            result.put("success", false);
            result.put("error", "支付处理失败: " + e.getMessage());
        }
        return result;
    }

    // ===== 取消订单 =====

    @Override
    @Transactional
    public Map<String, Object> cancelOrder(Long id) {
        Map<String, Object> result = new HashMap<>();
        try {
            Order order = orderRepository.findById(id).orElse(null);
            if (order == null) {
                result.put("success", false);
                result.put("error", "订单不存在");
                return result;
            }
            if (!"PENDING".equals(order.getStatus())) {
                result.put("success", false);
                result.put("error", "只有待支付订单可以取消");
                return result;
            }

            // 释放库存
            releaseStock(order);

            order.setStatus("CANCELLED");
            orderRepository.save(order);

            log.info("[orderService] 订单已取消: orderNo={}", order.getOrderNo());
            result.put("success", true);
            result.put("data", order);
        } catch (Exception e) {
            log.error("[orderService] 取消订单失败", e);
            result.put("success", false);
            result.put("error", "取消订单失败: " + e.getMessage());
        }
        return result;
    }

    // ===== 退款 =====

    @Override
    @Transactional
    public Map<String, Object> refundOrder(Long id) {
        Map<String, Object> result = new HashMap<>();
        try {
            Order order = orderRepository.findById(id).orElse(null);
            if (order == null) {
                result.put("success", false);
                result.put("error", "订单不存在");
                return result;
            }
            if (!"PAID".equals(order.getStatus())) {
                result.put("success", false);
                result.put("error", "只有已支付订单可以退款");
                return result;
            }

            // 释放库存
            releaseStock(order);

            order.setStatus("REFUNDED");
            orderRepository.save(order);

            log.info("[orderService] 订单已退款: orderNo={}", order.getOrderNo());
            result.put("success", true);
            result.put("data", order);
        } catch (Exception e) {
            log.error("[orderService] 退款失败", e);
            result.put("success", false);
            result.put("error", "退款失败: " + e.getMessage());
        }
        return result;
    }

    // ===== 内部方法 =====

    /**
     * 释放订单占用的库存
     */
    private void releaseStock(Order order) {
        try {
            if ("ticket".equals(order.getOrderType())) {
                goodsFeignClient.releaseStock(order.getItemId(), order.getQuantity());
            } else if ("cultural".equals(order.getOrderType())) {
                culturalFeignClient.releaseStock(order.getItemId(), order.getQuantity());
            }
        } catch (Exception e) {
            log.warn("[orderService] 释放库存失败: {}", e.getMessage());
        }
    }

    /**
     * 判断 Feign 响应是否成功
     */
    private boolean isSuccess(Map<String, Object> response) {
        return response != null && Boolean.TRUE.equals(response.get("success"));
    }
}
