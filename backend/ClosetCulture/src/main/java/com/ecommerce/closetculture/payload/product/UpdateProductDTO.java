package com.ecommerce.closetculture.payload.product;

import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

@Data
public class UpdateProductDTO {

    @NotEmpty
    String prodName;

    @NotEmpty
    String priceRange;
}
