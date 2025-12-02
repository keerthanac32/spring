package com.ecommerce.closetculture.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.ecommerce.closetculture.model.Product;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    
}
