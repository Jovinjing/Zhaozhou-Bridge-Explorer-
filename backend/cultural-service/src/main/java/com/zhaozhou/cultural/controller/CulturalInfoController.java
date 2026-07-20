package com.zhaozhou.cultural.controller;

import com.zhaozhou.cultural.dto.ApiResponse;
import com.zhaozhou.cultural.entity.CulturalInfo;
import com.zhaozhou.cultural.service.CulturalInfoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

/**
 * 文创信息控制器
 */
@RestController
@RequestMapping("/api/cultural")
@CrossOrigin(origins = "*")
public class CulturalInfoController {

    @Autowired
    private CulturalInfoService culturalInfoService;

    /**
     * 获取文创信息列表
     */
    @GetMapping("/info")
    public ApiResponse<Page<CulturalInfo>> getInfoList(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String category) {
        try {
            Page<CulturalInfo> infoList = culturalInfoService.getInfoList(page - 1, pageSize, category);
            return ApiResponse.success(infoList);
        } catch (Exception e) {
            return ApiResponse.error("获取文创信息列表失败: " + e.getMessage());
        }
    }

    /**
     * 获取文创信息详情
     */
    @GetMapping("/info/{id}")
    public ApiResponse<CulturalInfo> getInfoDetail(@PathVariable Long id) {
        try {
            CulturalInfo info = culturalInfoService.getInfoById(id);
            if (info == null) {
                return ApiResponse.error("信息不存在");
            }
            // 增加浏览次数
            culturalInfoService.incrementViewCount(id);
            info.setViewCount(info.getViewCount() + 1);
            return ApiResponse.success(info);
        } catch (Exception e) {
            return ApiResponse.error("获取信息详情失败: " + e.getMessage());
        }
    }

    /**
     * 获取所有已发布的文创信息
     */
    @GetMapping("/info/all")
    public ApiResponse<?> getAllPublishedInfo() {
        try {
            return ApiResponse.success(culturalInfoService.getAllPublishedInfo());
        } catch (Exception e) {
            return ApiResponse.error("获取信息失败: " + e.getMessage());
        }
    }
}
