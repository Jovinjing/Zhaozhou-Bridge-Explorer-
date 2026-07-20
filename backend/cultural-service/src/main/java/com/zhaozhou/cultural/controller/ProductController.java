package com.zhaozhou.cultural.controller;

import com.zhaozhou.cultural.dto.ApiResponse;
import com.zhaozhou.cultural.entity.Product;
import com.zhaozhou.cultural.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

/**
 * 产品控制器
 */
@RestController
@RequestMapping("/api/cultural")
@CrossOrigin(origins = "*")
public class ProductController {

    @Autowired
    private ProductService productService;

    /**
     * 获取产品列表
     */
    @GetMapping("/products")
    public ApiResponse<Page<Product>> getProducts(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String category) {
        try {
            Page<Product> products = productService.getProducts(page - 1, pageSize, category);
            return ApiResponse.success(products);
        } catch (Exception e) {
            return ApiResponse.error("获取产品列表失败: " + e.getMessage());
        }
    }

    /**
     * 获取产品详情
     */
    @GetMapping("/products/{id}")
    public ApiResponse<Product> getProductDetail(@PathVariable Long id) {
        try {
            Product product = productService.getProductById(id);
            if (product == null) {
                return ApiResponse.error("产品不存在");
            }
            return ApiResponse.success(product);
        } catch (Exception e) {
            return ApiResponse.error("获取产品详情失败: " + e.getMessage());
        }
    }

    // ===== 库存管理（供 order 服务 Feign 调用） =====

    /**
     * 锁定产品库存
     */
    @PostMapping("/products/{id}/lock")
    public ApiResponse<String> lockStock(@PathVariable Long id, @RequestParam Integer quantity) {
        try {
            boolean success = productService.lockStock(id, quantity);
            if (success) {
                return ApiResponse.success("库存锁定成功");
            }
            return ApiResponse.error("库存不足");
        } catch (Exception e) {
            return ApiResponse.error("锁定库存失败: " + e.getMessage());
        }
    }

    /**
     * 释放产品库存
     */
    @PostMapping("/products/{id}/unlock")
    public ApiResponse<String> releaseStock(@PathVariable Long id, @RequestParam Integer quantity) {
        try {
            productService.releaseStock(id, quantity);
            return ApiResponse.success("库存释放成功");
        } catch (Exception e) {
            return ApiResponse.error("释放库存失败: " + e.getMessage());
        }
    }
}
