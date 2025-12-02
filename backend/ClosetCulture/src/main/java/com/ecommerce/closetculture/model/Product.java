package com.ecommerce.closetculture.model;

import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import lombok.Data;

@Entity
@Data
public class Product {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long prodId;

    String prodName;

    String priceRange;

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL)
    List<CollectionStore> collList;
}
