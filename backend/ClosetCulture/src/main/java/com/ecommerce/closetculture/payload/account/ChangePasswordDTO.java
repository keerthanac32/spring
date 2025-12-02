package com.ecommerce.closetculture.payload.account;

import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

@Data
public class ChangePasswordDTO {
    
    @NotEmpty
    String oldPassword;

    @NotEmpty
    String newPassword;
}
