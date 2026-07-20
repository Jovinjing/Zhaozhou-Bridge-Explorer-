package com.zhaozhou.cultural.service;

import com.zhaozhou.cultural.entity.Reservation;
import com.zhaozhou.cultural.repository.ReservationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

/**
 * 预约服务
 */
@Service
public class ReservationService {

    @Autowired
    private ReservationRepository reservationRepository;

    /**
     * 创建预约
     */
    @Transactional
    public Reservation createReservation(Reservation reservation) {
        return reservationRepository.save(reservation);
    }

    /**
     * 根据用户ID获取预约列表
     */
    public List<Reservation> getReservationByUserId(String userId) {
        return reservationRepository.findByUserId(userId);
    }

    /**
     * 根据ID获取预约详情
     */
    public Reservation getReservationById(Long id) {
        Optional<Reservation> reservation = reservationRepository.findById(id);
        return reservation.orElse(null);
    }

    /**
     * 更新预约状态
     * 状态：待确认(0)、已确认(1)、已完成(2)、已取消(3)
     */
    @Transactional
    public Reservation updateReservationStatus(Long id, Integer status) {
        Optional<Reservation> reservationOptional = reservationRepository.findById(id);
        if (reservationOptional.isPresent()) {
            Reservation reservation = reservationOptional.get();
            reservation.setStatus(status);
            return reservationRepository.save(reservation);
        }
        return null;
    }

    /**
     * 取消预约
     */
    @Transactional
    public boolean cancelReservation(Long id) {
        Optional<Reservation> reservationOptional = reservationRepository.findById(id);
        if (reservationOptional.isPresent()) {
            Reservation reservation = reservationOptional.get();
            reservation.setStatus(3); // 已取消
            reservationRepository.save(reservation);
            return true;
        }
        return false;
    }

    /**
     * 删除预约
     */
    @Transactional
    public void deleteReservation(Long id) {
        reservationRepository.deleteById(id);
    }

    /**
     * 根据用户ID和产品ID查询预约记录
     */
    public List<Reservation> getReservationByUserIdAndProductId(String userId, Long productId) {
        return reservationRepository.findByUserIdAndProductId(userId, productId);
    }

    /**
     * 清空用户预约记录
     */
    @Transactional
    public void clearReservationsByUserId(String userId) {
        reservationRepository.deleteByUserId(userId);
    }
}
