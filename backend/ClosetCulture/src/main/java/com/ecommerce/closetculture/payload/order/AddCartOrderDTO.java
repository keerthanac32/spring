package com.ecommerce.closetculture.payload.order;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AddCartOrderDTO {

    @NotEmpty
    String paymentType;

    @NotEmpty
    String ordAddress;

    @NotNull
    String phNum;
}
