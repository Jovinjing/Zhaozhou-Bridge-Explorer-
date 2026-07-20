package com.hzdl.order.repository;

import com.hzdl.order.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 订单 Repository
 */
@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    /**
     * 根据订单编号查询
     */
    Optional<Order> findByOrderNo(String orderNo);

    /**
     * 根据用户ID查询订单列表（按创建时间降序）
     */
    List<Order> findByUserIdOrderByCreateTimeDesc(Long userId);

    /**
     * 根据用户ID和订单类型查询
     */
    List<Order> findByUserIdAndOrderTypeOrderByCreateTimeDesc(Long userId, String orderType);

    /**
     * 根据状态查询订单
     */
    List<Order> findByStatusOrderByCreateTimeDesc(String status);
}
