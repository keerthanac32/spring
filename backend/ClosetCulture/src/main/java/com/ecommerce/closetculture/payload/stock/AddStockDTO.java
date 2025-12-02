package com.ecommerce.closetculture.payload.stock;

import lombok.Data;

@Data
public class AddStockDTO {
    
    String size;

    String color;

    Long price;

    Long stock;
}
