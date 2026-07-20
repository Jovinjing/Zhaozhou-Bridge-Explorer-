package com.hzdl.goods.repository;

import com.hzdl.goods.entity.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 门票 Repository
 */
@Repository
public interface TicketRepository extends JpaRepository<Ticket, Long> {

    /**
     * 根据类型查询门票
     */
    List<Ticket> findByType(String type);

    /**
     * 查询所有在售门票
     */
    List<Ticket> findByStatus(Integer status);

    /**
     * 锁定库存（扣减）
     */
    @Modifying
    @Query("UPDATE Ticket t SET t.stock = t.stock - :quantity WHERE t.id = :id AND t.stock >= :quantity")
    int lockStock(@Param("id") Long id, @Param("quantity") Integer quantity);

    /**
     * 释放库存（加回）
     */
    @Modifying
    @Query("UPDATE Ticket t SET t.stock = t.stock + :quantity WHERE t.id = :id")
    int releaseStock(@Param("id") Long id, @Param("quantity") Integer quantity);
}
