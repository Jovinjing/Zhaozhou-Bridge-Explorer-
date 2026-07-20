package com.zhaozhou.cultural.controller;

import com.zhaozhou.cultural.dto.ApiResponse;
import com.zhaozhou.cultural.entity.Reservation;
import com.zhaozhou.cultural.service.ReservationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 预约控制器
 */
@RestController
@RequestMapping("/api/cultural")
@CrossOrigin(origins = "*")
public class ReservationController {

    @Autowired
    private ReservationService reservationService;

    /**
     * 创建预约
     */
    @PostMapping("/reservation")
    public ApiResponse<Reservation> createReservation(@RequestBody Reservation reservation) {
        try {
            Reservation result = reservationService.createReservation(reservation);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("创建预约失败: " + e.getMessage());
        }
    }

    /**
     * 获取预约列表
     */
    @GetMapping("/reservation")
    public ApiResponse<List<Reservation>> getReservationList(@RequestParam String userId) {
        try {
            List<Reservation> reservationList = reservationService.getReservationByUserId(userId);
            return ApiResponse.success(reservationList);
        } catch (Exception e) {
            return ApiResponse.error("获取预约列表失败: " + e.getMessage());
        }
    }
}
