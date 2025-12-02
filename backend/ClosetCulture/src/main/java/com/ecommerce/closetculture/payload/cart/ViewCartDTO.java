package com.ecommerce.closetculture.payload.cart;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ViewCartDTO {

    Long stockId;

    String collName;

    String type;
    
    String size;

    String color;

    Long price;

    Long stock;

    Long quantity;
}
