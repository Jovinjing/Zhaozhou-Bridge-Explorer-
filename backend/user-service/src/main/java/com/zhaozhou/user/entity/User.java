package com.zhaozhou.user.entity;

import lombok.Data;
import javax.persistence.*;
import java.time.LocalDateTime;

/**
 * 用户实体类
 */
@Data
@Entity
@Table(name = "user")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String username;

    /**
     * 密码（登录用）
     */
    @Column(length = 100)
    private String password;

    /**
     * 微信 OpenId（微信登录用）
     */
    @Column(name = "open_id", length = 100)
    private String openId;

    /**
     * 昵称
     */
    @Column(length = 50)
    private String nickname;

    @Column(length = 100)
    private String email;

    @Column(length = 30)
    private String phone;

    /**
     * 头像URL
     */
    @Column(name = "avatar_url", length = 500)
    private String avatarUrl;

    @Column(nullable = false)
    private Integer status = 1;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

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
