package com.ecommerce.closetculture.payload.product;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ViewProductDTO {
    
    @NotNull
    Long prodId;

    @NotEmpty
    String prodName;

    @NotEmpty
    String priceRange;
}
