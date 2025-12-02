package com.ecommerce.closetculture.model;

import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Account {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long accId;

    String name;

    String email;

    String password;

    String authority;

    @OneToMany(mappedBy = "account", cascade = CascadeType.ALL)
    private List<OrderItem> cart = new ArrayList<>();

    @OneToMany (mappedBy = "account", cascade = CascadeType.ALL)
    List<Order> orders;
}
