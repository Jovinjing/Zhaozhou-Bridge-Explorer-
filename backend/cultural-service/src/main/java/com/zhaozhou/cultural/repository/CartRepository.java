package com.zhaozhou.cultural.repository;

import com.zhaozhou.cultural.entity.Cart;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 购物车Repository
 */
@Repository
public interface CartRepository extends JpaRepository<Cart, Long> {

    /**
     * 根据用户ID查询购物车列表
     */
    List<Cart> findByUserId(String userId);

    /**
     * 根据用户ID和产品ID查询购物车记录
     */
    Optional<Cart> findByUserIdAndProductId(String userId, Long productId);

    /**
     * 删除用户的购物车记录
     */
    void deleteByUserId(String userId);
}
