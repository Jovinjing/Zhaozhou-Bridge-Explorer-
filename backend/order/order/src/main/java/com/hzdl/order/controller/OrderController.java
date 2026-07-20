package com.hzdl.order.controller;

import com.hzdl.order.entity.Order;
import com.hzdl.order.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("order")
public class OrderController {

    @Autowired
    private OrderService orderService;

    // ===== 查询接口 =====

    /**
     * 查询所有订单
     */
    @GetMapping("/all")
    public Map<String, Object> all() {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", orderService.findAll());
        return result;
    }

    /**
     * 根据ID查询订单
     */
    @GetMapping("/{id}")
    public Map<String, Object> one(@PathVariable Long id) {
        Map<String, Object> result = new HashMap<>();
        Order order = orderService.findById(id);
        if (order == null) {
            result.put("success", false);
            result.put("error", "订单不存在");
        } else {
            result.put("success", true);
            result.put("data", order);
        }
        return result;
    }

    /**
     * 根据订单编号查询
     */
    @GetMapping("/no/{orderNo}")
    public Map<String, Object> findByOrderNo(@PathVariable String orderNo) {
        Map<String, Object> result = new HashMap<>();
        Order order = orderService.findByOrderNo(orderNo);
        if (order == null) {
            result.put("success", false);
            result.put("error", "订单不存在");
        } else {
            result.put("success", true);
            result.put("data", order);
        }
        return result;
    }

    /**
     * 根据用户ID查询订单列表
     */
    @GetMapping("/user/{userId}")
    public Map<String, Object> findByUserId(@PathVariable Long userId) {
        Map<String, Object> result = new HashMap<>();
        List<Order> orders = orderService.findByUserId(userId);
        result.put("success", true);
        result.put("data", orders);
        return result;
    }

    // ===== 创建订单 =====

    /**
     * 创建门票订单
     */
    @PostMapping("/create/ticket")
    public Map<String, Object> createTicketOrder(@RequestBody Map<String, Object> params) {
        return orderService.createTicketOrder(params);
    }

    /**
     * 创建文创产品订单
     */
    @PostMapping("/create/cultural")
    public Map<String, Object> createCulturalOrder(@RequestBody Map<String, Object> params) {
        return orderService.createCulturalOrder(params);
    }

    // ===== 支付与状态管理 =====

    /**
     * 支付回调
     */
    @PostMapping("/pay")
    public Map<String, Object> pay(@RequestParam String orderNo, @RequestParam(defaultValue = "wechat") String payMethod) {
        return orderService.payOrder(orderNo, payMethod);
    }

    /**
     * 取消订单
     */
    @PostMapping("/{id}/cancel")
    public Map<String, Object> cancel(@PathVariable Long id) {
        return orderService.cancelOrder(id);
    }

    /**
     * 退款
     */
    @PostMapping("/{id}/refund")
    public Map<String, Object> refund(@PathVariable Long id) {
        return orderService.refundOrder(id);
    }
}
