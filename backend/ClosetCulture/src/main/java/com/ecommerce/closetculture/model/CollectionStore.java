package com.ecommerce.closetculture.model;

import java.util.List;

import jakarta.persistence.CascadeType;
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
public class CollectionStore {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long collId;

    String collname;

    String collType;

    String img;

    @ManyToOne
    @JoinColumn(name = "productId", referencedColumnName = "prodId", nullable = false)
    Product product;

    @OneToMany(mappedBy = "collection", cascade = CascadeType.ALL)
    List<Stock> stocks;
}
