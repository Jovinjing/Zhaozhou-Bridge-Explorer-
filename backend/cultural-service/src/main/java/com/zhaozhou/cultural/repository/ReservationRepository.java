package com.zhaozhou.cultural.repository;

import com.zhaozhou.cultural.entity.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 预约Repository
 */
@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    /**
     * 根据用户ID查询预约列表
     */
    List<Reservation> findByUserId(String userId);

    /**
     * 根据用户ID和产品ID查询预约记录
     */
    List<Reservation> findByUserIdAndProductId(String userId, Long productId);

    /**
     * 删除用户的预约记录
     */
    void deleteByUserId(String userId);
}
