package com.zhaozhou.cultural.service;

import com.zhaozhou.cultural.entity.Cart;
import com.zhaozhou.cultural.repository.CartRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

/**
 * 购物车服务
 */
@Service
public class CartService {

    @Autowired
    private CartRepository cartRepository;

    /**
     * 添加到购物车
     * 如果购物车中已存在该商品，则更新数量
     */
    @Transactional
    public Cart addToCart(Cart cart) {
        Optional<Cart> existingCart = cartRepository.findByUserIdAndProductId(cart.getUserId(), cart.getProductId());
        if (existingCart.isPresent()) {
            Cart cartItem = existingCart.get();
            cartItem.setQuantity(cartItem.getQuantity() + cart.getQuantity());
            return cartRepository.save(cartItem);
        }
        return cartRepository.save(cart);
    }

    /**
     * 根据用户ID获取购物车列表
     */
    public List<Cart> getCartByUserId(String userId) {
        return cartRepository.findByUserId(userId);
    }

    /**
     * 更新购物车商品数量
     */
    @Transactional
    public Cart updateCartQuantity(Long cartId, Integer quantity) {
        Optional<Cart> cartOptional = cartRepository.findById(cartId);
        if (cartOptional.isPresent()) {
            Cart cart = cartOptional.get();
            cart.setQuantity(quantity);
            return cartRepository.save(cart);
        }
        return null;
    }

    /**
     * 从购物车中删除商品
     */
    @Transactional
    public void removeFromCart(Long cartId) {
        cartRepository.deleteById(cartId);
    }

    /**
     * 清空用户购物车
     */
    @Transactional
    public void clearCart(String userId) {
        cartRepository.deleteByUserId(userId);
    }
}
