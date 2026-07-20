package com.hzdl.goods.controller;

import com.hzdl.goods.entity.Ticket;
import com.hzdl.goods.entity.TicketHeatmap;
import com.hzdl.goods.service.GoodsService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("goods")
@Slf4j
public class GoodsController {

    @Autowired
    private GoodsService goodsService;

    @Value("${server.port}")
    private String port;

    //查询所有商品（示例）
    @RequestMapping("all")
    public Object all(){
        return goodsService.findAll();
    }

    //根据ID查询商品（示例）
    @RequestMapping("one")
    public Object one(Integer id){
        log.info("调用商品微服务，端口号为："+port);
        return goodsService.findById(id);
    }

    // ===== 门票接口 =====

    /**
     * 获取所有在售门票
     */
    @GetMapping("/tickets")
    public Map<String, Object> getAllTickets() {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", goodsService.findAllTickets());
        return result;
    }

    /**
     * 根据ID获取门票详情
     */
    @GetMapping("/tickets/{id}")
    public Map<String, Object> getTicketById(@PathVariable Long id) {
        Map<String, Object> result = new HashMap<>();
        Ticket ticket = goodsService.findTicketById(id);
        if (ticket == null) {
            result.put("success", false);
            result.put("error", "门票不存在");
        } else {
            result.put("success", true);
            result.put("data", ticket);
        }
        return result;
    }

    /**
     * 根据类型查询门票
     */
    @GetMapping("/tickets/type/{type}")
    public Map<String, Object> getTicketsByType(@PathVariable String type) {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("data", goodsService.findTicketsByType(type));
        return result;
    }

    // ===== 库存管理（供 order 服务 Feign 调用） =====

    /**
     * 锁定门票库存
     */
    @PostMapping("/tickets/{id}/lock")
    public Map<String, Object> lockStock(@PathVariable Long id, @RequestParam Integer quantity) {
        Map<String, Object> result = new HashMap<>();
        boolean success = goodsService.lockStock(id, quantity);
        result.put("success", success);
        if (!success) {
            result.put("error", "库存不足");
        }
        return result;
    }

    /**
     * 释放门票库存
     */
    @PostMapping("/tickets/{id}/unlock")
    public Map<String, Object> releaseStock(@PathVariable Long id, @RequestParam Integer quantity) {
        Map<String, Object> result = new HashMap<>();
        goodsService.releaseStock(id, quantity);
        result.put("success", true);
        return result;
    }

    // ===== 热力图接口 =====

    /**
     * 获取指定日期的热力图数据
     */
    @GetMapping("/tickets/heatmap")
    public Map<String, Object> getHeatmap(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        Map<String, Object> result = new HashMap<>();
        List<TicketHeatmap> data = goodsService.getHeatmapByDate(date);
        result.put("success", true);
        result.put("data", data);
        return result;
    }

    /**
     * 获取日期范围的热力图数据
     */
    @GetMapping("/tickets/heatmap/range")
    public Map<String, Object> getHeatmapRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        Map<String, Object> result = new HashMap<>();
        List<TicketHeatmap> data = goodsService.getHeatmapByDateRange(startDate, endDate);
        result.put("success", true);
        result.put("data", data);
        return result;
    }

    /**
     * 增加热力图计数（供 order 服务 Feign 调用）
     */
    @PostMapping("/tickets/heatmap/increment")
    public Map<String, Object> incrementHeatmap(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam String timeSlot,
            @RequestParam(defaultValue = "1") Integer count) {
        Map<String, Object> result = new HashMap<>();
        goodsService.incrementHeatmap(date, timeSlot, count);
        result.put("success", true);
        return result;
    }
}
