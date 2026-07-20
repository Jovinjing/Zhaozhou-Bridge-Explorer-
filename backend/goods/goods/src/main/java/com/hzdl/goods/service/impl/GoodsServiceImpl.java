package com.hzdl.goods.service.impl;

import com.hzdl.goods.entity.Goods;
import com.hzdl.goods.entity.Ticket;
import com.hzdl.goods.entity.TicketHeatmap;
import com.hzdl.goods.repository.TicketHeatmapRepository;
import com.hzdl.goods.repository.TicketRepository;
import com.hzdl.goods.service.GoodsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
public class GoodsServiceImpl implements GoodsService {
    //初始化商品集合（示例数据）
    private static final Map<Integer,Goods> goodsMap = new HashMap<>();
    static {
        Goods goods1 = new Goods(1,"手机",1000);
        Goods goods2 = new Goods(2,"电脑",3000);
        Goods goods3 = new Goods(3,"洗衣机",2000);
        goodsMap.put(goods1.getId(),goods1);
        goodsMap.put(goods2.getId(),goods2);
        goodsMap.put(goods3.getId(),goods3);
    }

    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private TicketHeatmapRepository ticketHeatmapRepository;

    @Override
    public List<Goods> findAll() {
        return new ArrayList<>(goodsMap.values());
    }

    @Override
    public Goods findById(Integer id) {
        return goodsMap.get(id);
    }

    // ===== 门票相关实现 =====

    @Override
    public List<Ticket> findAllTickets() {
        return ticketRepository.findByStatus(1);
    }

    @Override
    public Ticket findTicketById(Long id) {
        Optional<Ticket> ticket = ticketRepository.findById(id);
        return ticket.orElse(null);
    }

    @Override
    public List<Ticket> findTicketsByType(String type) {
        return ticketRepository.findByType(type);
    }

    @Override
    public Ticket createTicket(Ticket ticket) {
        return ticketRepository.save(ticket);
    }

    // ===== 库存管理 =====

    @Override
    @Transactional
    public boolean lockStock(Long ticketId, Integer quantity) {
        int affected = ticketRepository.lockStock(ticketId, quantity);
        return affected > 0;
    }

    @Override
    @Transactional
    public boolean releaseStock(Long ticketId, Integer quantity) {
        int affected = ticketRepository.releaseStock(ticketId, quantity);
        return affected > 0;
    }

    // ===== 热力图 =====

    @Override
    public List<TicketHeatmap> getHeatmapByDate(LocalDate date) {
        return ticketHeatmapRepository.findByDateOrderByTimeSlotAsc(date);
    }

    @Override
    public List<TicketHeatmap> getHeatmapByDateRange(LocalDate startDate, LocalDate endDate) {
        return ticketHeatmapRepository.findByDateBetweenOrderByDateAscTimeSlotAsc(startDate, endDate);
    }

    @Override
    @Transactional
    public void incrementHeatmap(LocalDate date, String timeSlot, Integer count) {
        // 先尝试更新已有记录
        int affected = ticketHeatmapRepository.incrementCount(date, timeSlot, count);
        if (affected == 0) {
            // 不存在则创建新记录
            TicketHeatmap heatmap = new TicketHeatmap();
            heatmap.setDate(date);
            heatmap.setTimeSlot(timeSlot);
            heatmap.setCount(count);
            ticketHeatmapRepository.save(heatmap);
        }
    }
}
