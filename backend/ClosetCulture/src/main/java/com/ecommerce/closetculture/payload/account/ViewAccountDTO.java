package com.ecommerce.closetculture.payload.account;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ViewAccountDTO {
    
    Long accId;

    String name;

    String email;

    String authority;
}
