package com.ecommerce.closetculture.payload.auth;

import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

@Data
public class UserLoginDTO {

    @NotEmpty
    String username;

    @NotEmpty
    String password;
}
