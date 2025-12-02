package com.ecommerce.closetculture.payload.order;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AddOrderDTO {

    @NotNull
    Long quantity;

    @NotEmpty
    String paymentType;

    @NotEmpty
    String ordAddress;

    @NotNull
    String phNum;

}
