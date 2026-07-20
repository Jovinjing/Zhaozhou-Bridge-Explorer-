package com.zhaozhou.cultural.entity;

import lombok.Data;
import javax.persistence.*;
import java.time.LocalDateTime;

/**
 * 文创信息实体类
 */
@Data
@Entity
@Table(name = "cultural_info")
public class CulturalInfo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 信息标题
     */
    @Column(nullable = false, length = 100)
    private String title;

    /**
     * 信息类别
     */
    @Column(nullable = false, length = 50)
    private String category;

    /**
     * 信息内容
     */
    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    /**
     * 封面图片URL
     */
    @Column(name = "cover_image", length = 255)
    private String coverImage;

    /**
     * 作者
     */
    @Column(length = 50)
    private String author;

    /**
     * 来源
     */
    @Column(length = 100)
    private String source;

    /**
     * 发布时间
     */
    @Column(name = "publish_time")
    private LocalDateTime publishTime;

    /**
     * 浏览次数
     */
    @Column(name = "view_count")
    private Integer viewCount = 0;

    /**
     * 状态：1-发布，0-草稿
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
        if (viewCount == null) viewCount = 0;
    }

    @PreUpdate
    protected void onUpdate() {
        updateTime = LocalDateTime.now();
    }
}
