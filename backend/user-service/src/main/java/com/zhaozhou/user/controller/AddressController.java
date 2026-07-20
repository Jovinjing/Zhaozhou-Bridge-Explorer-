package com.zhaozhou.user.controller;

import com.zhaozhou.user.dto.ApiResponse;
import com.zhaozhou.user.entity.Address;
import com.zhaozhou.user.service.AddressService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 地址控制器
 * 路径前缀: /api/user
 * 网关路由: /user-service/api/user/**
 */
@RestController
@RequestMapping("/api/user")
@CrossOrigin(origins = "*")
public class AddressController {

    @Autowired
    private AddressService addressService;

    @GetMapping("/address")
    public ApiResponse<List<Address>> getAddresses(@RequestParam String userId) {
        try {
            return ApiResponse.success(addressService.getAddressesByUserId(userId));
        } catch (Exception e) {
            return ApiResponse.error("获取地址列表失败: " + e.getMessage());
        }
    }

    @GetMapping("/address/{id}")
    public ApiResponse<Address> getAddressById(@PathVariable Long id) {
        try {
            Address address = addressService.getAddressById(id);
            if (address == null) {
                return ApiResponse.error("地址不存在");
            }
            return ApiResponse.success(address);
        } catch (Exception e) {
            return ApiResponse.error("获取地址失败: " + e.getMessage());
        }
    }

    @PostMapping("/address")
    public ApiResponse<Address> addAddress(@RequestBody Address address) {
        try {
            return ApiResponse.success(addressService.addAddress(address));
        } catch (Exception e) {
            return ApiResponse.error("添加地址失败: " + e.getMessage());
        }
    }

    @PutMapping("/address/{id}")
    public ApiResponse<Address> updateAddress(@PathVariable Long id, @RequestBody Address address) {
        try {
            address.setId(id);
            return ApiResponse.success(addressService.updateAddress(address));
        } catch (Exception e) {
            return ApiResponse.error("更新地址失败: " + e.getMessage());
        }
    }

    @DeleteMapping("/address/{id}")
    public ApiResponse<String> deleteAddress(@PathVariable Long id) {
        try {
            addressService.deleteAddress(id);
            return ApiResponse.success("删除成功");
        } catch (Exception e) {
            return ApiResponse.error("删除地址失败: " + e.getMessage());
        }
    }
}
