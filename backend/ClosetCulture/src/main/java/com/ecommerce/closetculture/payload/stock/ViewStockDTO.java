package com.ecommerce.closetculture.payload.stock;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ViewStockDTO {

    Long stockId;

    String collName;
    
    String size;

    String color;

    Long price;

    Long stock;

    Long collId;
}
