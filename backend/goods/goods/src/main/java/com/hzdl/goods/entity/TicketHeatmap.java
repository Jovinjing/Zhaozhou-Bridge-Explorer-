package com.hzdl.goods.entity;

import lombok.Data;

import javax.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 门票热力图实体
 * 记录每日各时段的预约热度
 */
@Data
@Entity
@Table(name = "ticket_heatmap")
public class TicketHeatmap {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 日期
     */
    @Column(nullable = false)
    private LocalDate date;

    /**
     * 时段（如：08:00-10:00, 10:00-12:00, 12:00-14:00, 14:00-16:00, 16:00-18:00）
     */
    @Column(name = "time_slot", nullable = false, length = 20)
    private String timeSlot;

    /**
     * 预约人数
     */
    @Column(nullable = false)
    private Integer count = 0;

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
