package com.ecommerce.closetculture.model;

import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import lombok.Data;

@Entity
@Data
public class Stock {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long stockId;

    String size;

    String color;

    Long price;

    Long stock;

    String img;

    @ManyToOne
    @JoinColumn(name = "collectionId", referencedColumnName = "collId", nullable = false)
    CollectionStore collection;

    @OneToMany(mappedBy = "stock")
    private List<OrderItem> orderItems = new ArrayList<>();
    
}
