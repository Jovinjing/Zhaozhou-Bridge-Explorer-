package com.zhaozhou.user.service;

import com.zhaozhou.user.entity.Address;
import com.zhaozhou.user.repository.AddressRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class AddressService {

    @Autowired
    private AddressRepository addressRepository;

    public List<Address> getAddressesByUserId(String userId) {
        return addressRepository.findByUserId(userId);
    }

    public Address getAddressById(Long id) {
        Optional<Address> address = addressRepository.findById(id);
        return address.orElse(null);
    }

    @Transactional
    public Address addAddress(Address address) {
        if (address.getIsDefault() == 1) {
            List<Address> defaults = addressRepository.findByUserIdAndIsDefault(address.getUserId(), 1);
            for (Address addr : defaults) {
                addr.setIsDefault(0);
                addressRepository.save(addr);
            }
        }
        return addressRepository.save(address);
    }

    @Transactional
    public Address updateAddress(Address address) {
        if (address.getIsDefault() == 1) {
            List<Address> defaults = addressRepository.findByUserIdAndIsDefault(address.getUserId(), 1);
            for (Address addr : defaults) {
                if (!addr.getId().equals(address.getId())) {
                    addr.setIsDefault(0);
                    addressRepository.save(addr);
                }
            }
        }
        return addressRepository.save(address);
    }

    @Transactional
    public void deleteAddress(Long id) {
        addressRepository.deleteById(id);
    }
}
