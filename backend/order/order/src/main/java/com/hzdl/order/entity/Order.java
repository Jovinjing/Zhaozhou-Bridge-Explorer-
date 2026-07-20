package com.hzdl.order.entity;

import lombok.Data;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 订单实体
 */
@Data
@Entity
@Table(name = "orders")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 订单编号
     */
    @Column(name = "order_no", nullable = false, unique = true, length = 32)
    private String orderNo;

    /**
     * 用户ID
     */
    @Column(name = "user_id", nullable = false)
    private Long userId;

    /**
     * 订单类型：ticket-门票，cultural-文创产品
     */
    @Column(name = "order_type", nullable = false, length = 20)
    private String orderType;

    /**
     * 商品/门票ID
     */
    @Column(name = "item_id", nullable = false)
    private Long itemId;

    /**
     * 商品名称（冗余，方便查询）
     */
    @Column(name = "item_name", length = 100)
    private String itemName;

    /**
     * 数量
     */
    @Column(nullable = false)
    private Integer quantity;

    /**
     * 单价
     */
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    /**
     * 总金额
     */
    @Column(name = "total_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalAmount;

    /**
     * 订单状态：PENDING-待支付，PAID-已支付，CANCELLED-已取消，REFUNDING-退款中，REFUNDED-已退款
     */
    @Column(nullable = false, length = 20)
    private String status = "PENDING";

    /**
     * 收货地址ID（文创产品需要）
     */
    @Column(name = "address_id")
    private Long addressId;

    /**
     * 游览日期（门票需要）
     */
    @Column(name = "visit_date")
    private String visitDate;

    /**
     * 游览时段（门票需要）
     */
    @Column(name = "visit_time_slot", length = 20)
    private String visitTimeSlot;

    /**
     * 支付时间
     */
    @Column(name = "pay_time")
    private LocalDateTime payTime;

    /**
     * 支付方式
     */
    @Column(name = "pay_method", length = 20)
    private String payMethod;

    /**
     * 备注
     */
    @Column(length = 500)
    private String remark;

    /**
     * 创建时间
     */
    @Column(name = "create_time")
    private LocalDateTime createTime;

    /**
     * 更新时间
     */
    @Column(name = "update_time")
    private LocalDateTime updateTime;

    @PrePersist
    protected void onCreate() {
        createTime = LocalDateTime.now();
        updateTime = LocalDateTime.now();
        if (orderNo == null) {
            orderNo = generateOrderNo();
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updateTime = LocalDateTime.now();
    }

    /**
     * 生成订单编号：yyyyMMdd + 8位随机数
     */
    private String generateOrderNo() {
        String datePart = java.time.LocalDate.now().toString().replace("-", "");
        String randomPart = String.format("%08d", (int)(Math.random() * 100000000));
        return "ORD" + datePart + randomPart;
    }
}
