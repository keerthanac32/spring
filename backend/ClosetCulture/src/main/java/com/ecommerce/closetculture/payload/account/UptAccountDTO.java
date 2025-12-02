package com.ecommerce.closetculture.payload.account;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

@Data
public class UptAccountDTO {

    @NotEmpty
    String name;

    @NotEmpty
    @Email
    String email;
}
