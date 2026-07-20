package com.hzdl.goods.repository;

import com.hzdl.goods.entity.TicketHeatmap;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * 门票热力图 Repository
 */
@Repository
public interface TicketHeatmapRepository extends JpaRepository<TicketHeatmap, Long> {

    /**
     * 查询指定日期的所有时段热度
     */
    List<TicketHeatmap> findByDateOrderByTimeSlotAsc(LocalDate date);

    /**
     * 查询指定日期范围的时段热度
     */
    List<TicketHeatmap> findByDateBetweenOrderByDateAscTimeSlotAsc(LocalDate startDate, LocalDate endDate);

    /**
     * 查询指定日期和时段的热度记录
     */
    Optional<TicketHeatmap> findByDateAndTimeSlot(LocalDate date, String timeSlot);

    /**
     * 增加指定日期和时段的预约人数
     */
    @Modifying
    @Query("UPDATE TicketHeatmap h SET h.count = h.count + :count WHERE h.date = :date AND h.timeSlot = :timeSlot")
    int incrementCount(@Param("date") LocalDate date, @Param("timeSlot") String timeSlot, @Param("count") Integer count);
}
