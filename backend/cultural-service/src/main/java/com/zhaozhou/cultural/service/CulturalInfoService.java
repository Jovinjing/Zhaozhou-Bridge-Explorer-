package com.zhaozhou.cultural.service;

import com.zhaozhou.cultural.entity.CulturalInfo;
import com.zhaozhou.cultural.repository.CulturalInfoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

/**
 * 文创信息服务
 */
@Service
public class CulturalInfoService {

    @Autowired
    private CulturalInfoRepository culturalInfoRepository;

    /**
     * 获取信息列表
     */
    public Page<CulturalInfo> getInfoList(int page, int pageSize, String category) {
        Pageable pageable = PageRequest.of(page, pageSize);
        if (category != null && !category.isEmpty()) {
            return culturalInfoRepository.findByCategoryAndStatus(category, 1, pageable);
        }
        return culturalInfoRepository.findByStatus(1, pageable);
    }

    /**
     * 根据ID获取信息
     */
    public CulturalInfo getInfoById(Long id) {
        Optional<CulturalInfo> info = culturalInfoRepository.findById(id);
        return info.orElse(null);
    }

    /**
     * 获取所有已发布信息
     */
    public List<CulturalInfo> getAllPublishedInfo() {
        return culturalInfoRepository.findByStatusOrderByPublishTimeDesc(1);
    }

    /**
     * 增加浏览次数
     */
    @Transactional
    public void incrementViewCount(Long id) {
        Optional<CulturalInfo> info = culturalInfoRepository.findById(id);
        if (info.isPresent()) {
            CulturalInfo culturalInfo = info.get();
            culturalInfo.setViewCount(culturalInfo.getViewCount() + 1);
            culturalInfoRepository.save(culturalInfo);
        }
    }

    /**
     * 创建信息
     */
    public CulturalInfo createInfo(CulturalInfo info) {
        return culturalInfoRepository.save(info);
    }

    /**
     * 更新信息
     */
    public CulturalInfo updateInfo(CulturalInfo info) {
        return culturalInfoRepository.save(info);
    }

    /**
     * 删除信息
     */
    public void deleteInfo(Long id) {
        culturalInfoRepository.deleteById(id);
    }
}
