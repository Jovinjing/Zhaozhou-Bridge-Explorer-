package com.hzdl.order.service;

import com.hzdl.order.entity.Order;

import java.util.List;
import java.util.Map;

public interface OrderService {

    /**
     * 查询所有订单
     */
    List<Order> findAll();

    /**
     * 根据ID查询订单
     */
    Order findById(Long id);

    /**
     * 根据订单编号查询
     */
    Order findByOrderNo(String orderNo);

    /**
     * 根据用户ID查询订单列表
     */
    List<Order> findByUserId(Long userId);

    /**
     * 创建订单（门票）
     * @param params 包含：userId, itemId(ticketId), quantity, visitDate, visitTimeSlot, remark
     * @return 创建结果
     */
    Map<String, Object> createTicketOrder(Map<String, Object> params);

    /**
     * 创建订单（文创产品）
     * @param params 包含：userId, itemId(productId), quantity, addressId, remark
     * @return 创建结果
     */
    Map<String, Object> createCulturalOrder(Map<String, Object> params);

    /**
     * 支付回调
     * @param orderNo 订单编号
     * @param payMethod 支付方式
     * @return 支付结果
     */
    Map<String, Object> payOrder(String orderNo, String payMethod);

    /**
     * 取消订单
     * @param id 订单ID
     * @return 取消结果
     */
    Map<String, Object> cancelOrder(Long id);

    /**
     * 退款
     * @param id 订单ID
     * @return 退款结果
     */
    Map<String, Object> refundOrder(Long id);
}
