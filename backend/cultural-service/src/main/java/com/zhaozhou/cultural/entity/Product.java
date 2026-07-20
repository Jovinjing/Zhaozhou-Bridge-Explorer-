package com.zhaozhou.cultural.entity;

import lombok.Data;
import javax.persistence.*;
import java.time.LocalDateTime;

/**
 * 产品实体类
 */
@Data
@Entity
@Table(name = "cultural_product")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 产品名称
     */
    @Column(nullable = false, length = 100)
    private String name;

    /**
     * 产品描述
     */
    @Column(length = 500)
    private String description;

    /**
     * 价格
     */
    @Column(nullable = false)
    private Double price;

    /**
     * 分类
     */
    @Column(length = 50)
    private String category;

    /**
     * 库存
     */
    @Column(nullable = false)
    private Integer stock;

    /**
     * 图片URL
     */
    @Column(length = 500)
    private String imageUrl;

    /**
     * 创建时间
     */
    @Column(name = "created_at")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
