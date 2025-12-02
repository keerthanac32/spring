package com.ecommerce.closetculture.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ecommerce.closetculture.model.Order;

public interface OrderRepository extends JpaRepository<Order, Long>{
    
}
