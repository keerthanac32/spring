package com.ecommerce.closetculture.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.ecommerce.closetculture.model.Product;
import com.ecommerce.closetculture.repository.ProductRepository;

@Service
public class ProductService {

    @Autowired
    private ProductRepository prodRepo;

    // ----------save a product-------------------------------------------------

    public void save(Product product) {
        prodRepo.save(product);
    }

    // ----------find a product by id-------------------------------------------------

    public Optional<Product> findById(Long id){
        return prodRepo.findById(id);
    }

    // ----------find all product-------------------------------------------------

    public List<Product> findAll(){
        return prodRepo.findAll();
    }

    // ----------delect product by id-------------------------------------------------

    public void delete(Product prod){
        prodRepo.delete(prod);
    }
}
