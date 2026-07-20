package com.hzdl.goods.service;

import com.hzdl.goods.entity.Goods;
import com.hzdl.goods.entity.Ticket;
import com.hzdl.goods.entity.TicketHeatmap;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface GoodsService {
    //查询全部商品
    List<Goods> findAll();
    //根据ID查询商品
    Goods findById(Integer id);

    // ===== 门票相关 =====
    //查询所有在售门票
    List<Ticket> findAllTickets();
    //根据ID查询门票
    Ticket findTicketById(Long id);
    //根据类型查询门票
    List<Ticket> findTicketsByType(String type);
    //创建门票
    Ticket createTicket(Ticket ticket);

    // ===== 库存管理 =====
    /**
     * 锁定门票库存（扣减）
     * @return true=锁定成功，false=库存不足
     */
    boolean lockStock(Long ticketId, Integer quantity);

    /**
     * 释放门票库存（加回）
     */
    boolean releaseStock(Long ticketId, Integer quantity);

    // ===== 热力图 =====
    /**
     * 获取指定日期的热力图数据
     */
    List<TicketHeatmap> getHeatmapByDate(LocalDate date);

    /**
     * 获取指定日期范围的热力图数据
     */
    List<TicketHeatmap> getHeatmapByDateRange(LocalDate startDate, LocalDate endDate);

    /**
     * 增加热力图计数（订单创建时调用）
     */
    void incrementHeatmap(LocalDate date, String timeSlot, Integer count);
}
