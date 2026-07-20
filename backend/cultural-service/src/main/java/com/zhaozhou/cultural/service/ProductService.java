package com.zhaozhou.cultural.service;

import com.zhaozhou.cultural.entity.Product;
import com.zhaozhou.cultural.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

/**
 * 产品服务
 */
@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    /**
     * 获取产品列表
     */
    public Page<Product> getProducts(int page, int pageSize, String category) {
        Pageable pageable = PageRequest.of(page, pageSize);
        if (category != null && !category.isEmpty()) {
            return productRepository.findByCategory(category, pageable);
        }
        return productRepository.findAll(pageable);
    }

    /**
     * 根据ID获取产品
     */
    public Product getProductById(Long id) {
        Optional<Product> product = productRepository.findById(id);
        return product.orElse(null);
    }

    /**
     * 创建产品
     */
    public Product createProduct(Product product) {
        return productRepository.save(product);
    }

    /**
     * 更新产品
     */
    public Product updateProduct(Product product) {
        return productRepository.save(product);
    }

    /**
     * 删除产品
     */
    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }

    /**
     * 锁定库存
     */
    @Transactional
    public boolean lockStock(Long id, Integer quantity) {
        return productRepository.lockStock(id, quantity) > 0;
    }

    /**
     * 释放库存
     */
    @Transactional
    public boolean releaseStock(Long id, Integer quantity) {
        return productRepository.releaseStock(id, quantity) > 0;
    }
}
