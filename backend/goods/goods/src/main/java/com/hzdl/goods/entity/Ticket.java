package com.hzdl.goods.entity;

import lombok.Data;
import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 门票实体类（虚拟商品）
 */
@Data
@Entity
@Table(name = "ticket")
public class Ticket {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 门票名称
     */
    @Column(nullable = false, length = 100)
    private String name;

    /**
     * 门票类型：成人票/学生票/团体票/免票预约
     */
    @Column(nullable = false, length = 50)
    private String type;

    /**
     * 门票价格
     */
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    /**
     * 库存数量
     */
    @Column(nullable = false)
    private Integer stock;

    /**
     * 门票描述
     */
    @Column(length = 500)
    private String description;

    /**
     * 有效期说明（如：购买后30天内有效）
     */
    @Column(name = "valid_date", length = 100)
    private String validDate;

    /**
     * 状态：1-在售，0-下架
     */
    @Column(nullable = false)
    private Integer status = 1;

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
    }

    @PreUpdate
    protected void onUpdate() {
        updateTime = LocalDateTime.now();
    }
}
