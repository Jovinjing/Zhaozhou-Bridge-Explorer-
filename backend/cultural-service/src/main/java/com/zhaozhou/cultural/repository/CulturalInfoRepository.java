package com.zhaozhou.cultural.repository;

import com.zhaozhou.cultural.entity.CulturalInfo;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 文创信息Repository
 */
@Repository
public interface CulturalInfoRepository extends JpaRepository<CulturalInfo, Long> {

    /**
     * 根据分类分页查询信息
     */
    Page<CulturalInfo> findByCategory(String category, Pageable pageable);

    /**
     * 查询已发布的信息
     */
    Page<CulturalInfo> findByStatus(Integer status, Pageable pageable);

    /**
     * 根据分类查询已发布的信息
     */
    Page<CulturalInfo> findByCategoryAndStatus(String category, Integer status, Pageable pageable);

    /**
     * 查询所有已发布的信息
     */
    List<CulturalInfo> findByStatusOrderByPublishTimeDesc(Integer status);
}
