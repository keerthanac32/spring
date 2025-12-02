package com.ecommerce.closetculture.service;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.ecommerce.closetculture.model.OrderItem;
import com.ecommerce.closetculture.repository.OrderItemRepository;

@Service
public class OrderItemService {

    @Autowired
    private OrderItemRepository ordItemRepo;

    // ------ find orderItem by Id -----------------------------

    public Optional<OrderItem> findById(Long id) {
        return ordItemRepo.findById(id);
    }

    // ------ save orderItem -----------------------------

    public void save(OrderItem orderItem) {
        ordItemRepo.save(orderItem);
    }
    // ------ delete by orderItem id-----------------------------
    
    public void deleteById(Long id) {
        ordItemRepo.deleteById(id);
    }

}
