package com.zhaozhou.user.repository;

import com.zhaozhou.user.entity.Address;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AddressRepository extends JpaRepository<Address, Long> {

    List<Address> findByUserId(String userId);

    List<Address> findByUserIdAndIsDefault(String userId, Integer isDefault);

    void deleteByUserId(String userId);
}
