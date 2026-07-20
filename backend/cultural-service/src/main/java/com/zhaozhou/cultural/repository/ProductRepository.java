package com.zhaozhou.cultural.repository;

import com.zhaozhou.cultural.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * 产品Repository
 */
@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    /**
     * 根据分类分页查询产品
     */
    Page<Product> findByCategory(String category, Pageable pageable);

    /**
     * 根据ID查询产品
     */
    Optional<Product> findById(Long id);

    /**
     * 锁定库存（扣减）
     */
    @Modifying
    @Query("UPDATE Product p SET p.stock = p.stock - :quantity WHERE p.id = :id AND p.stock >= :quantity")
    int lockStock(@Param("id") Long id, @Param("quantity") Integer quantity);

    /**
     * 释放库存（加回）
     */
    @Modifying
    @Query("UPDATE Product p SET p.stock = p.stock + :quantity WHERE p.id = :id")
    int releaseStock(@Param("id") Long id, @Param("quantity") Integer quantity);
}
