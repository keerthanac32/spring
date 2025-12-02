package com.ecommerce.closetculture.payload.order;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ViewOrderDTO {
    
    Long ordId;

    String  collName;

    Long quantity;

    String deliveryAt;

}
