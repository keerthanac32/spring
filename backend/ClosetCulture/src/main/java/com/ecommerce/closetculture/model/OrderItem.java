package com.ecommerce.closetculture.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

import lombok.Data;


@Entity
@Data

public class OrderItem {
   
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long ordItemId;

    Long quantity;

    @ManyToOne
    @JoinColumn(name = "stockId", referencedColumnName = "stockId", nullable = false)
    private Stock stock;

    @ManyToOne
    @JoinColumn(name = "ordId", referencedColumnName = "ordId")
    Order order;

    @ManyToOne
    @JoinColumn(name = "accId", referencedColumnName = "accId")
    private Account account;

    Boolean inCart;

}
