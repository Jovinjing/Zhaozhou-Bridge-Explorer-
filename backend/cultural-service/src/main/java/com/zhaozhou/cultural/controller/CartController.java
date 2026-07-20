package com.zhaozhou.cultural.controller;

import com.zhaozhou.cultural.dto.ApiResponse;
import com.zhaozhou.cultural.entity.Cart;
import com.zhaozhou.cultural.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 购物车控制器
 */
@RestController
@RequestMapping("/api/cultural")
@CrossOrigin(origins = "*")
public class CartController {

    @Autowired
    private CartService cartService;

    /**
     * 添加到购物车
     */
    @PostMapping("/cart")
    public ApiResponse<Cart> addToCart(@RequestBody Cart cart) {
        try {
            Cart result = cartService.addToCart(cart);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error("添加到购物车失败: " + e.getMessage());
        }
    }

    /**
     * 获取购物车列表
     */
    @GetMapping("/cart")
    public ApiResponse<List<Cart>> getCartList(@RequestParam String userId) {
        try {
            List<Cart> cartList = cartService.getCartByUserId(userId);
            return ApiResponse.success(cartList);
        } catch (Exception e) {
            return ApiResponse.error("获取购物车失败: " + e.getMessage());
        }
    }
}
