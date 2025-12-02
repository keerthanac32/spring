package com.ecommerce.closetculture.payload.account;

import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.media.Schema.RequiredMode;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@Schema(description = "Register an account")
public class AddAccountDTO {

    @NotEmpty
    @Schema(description = "enter username", example = "user", requiredMode = RequiredMode.REQUIRED)
    String name;

    @NotEmpty
    @Email
    @Schema(description = "enter your email", example = "user@gmail.com", requiredMode = RequiredMode.REQUIRED)
    String email;

    @NotEmpty
    @Size(min = 2)
    @Schema(description = "password must has atleast 6 letters", example = "user", requiredMode = RequiredMode.REQUIRED)
    String password;
}