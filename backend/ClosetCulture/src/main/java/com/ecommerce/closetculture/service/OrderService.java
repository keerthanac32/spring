package com.ecommerce.closetculture.service;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.ecommerce.closetculture.model.Order;
import com.ecommerce.closetculture.repository.OrderRepository;

@Service
public class OrderService {

    @Autowired
    private OrderRepository ordRepo;

    // ------ Save your order ----------------------------------------

    public void save(Order order) {
        ordRepo.save(order);
    }

    // ------ delete your order ----------------------------------------

    public void delete(Order order){
        ordRepo.delete(order);
    }

    // ------ find your order by id ----------------------------------------

    public Optional<Order> findById(Long ordId){
        return ordRepo.findById(ordId);
    }
}