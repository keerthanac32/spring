package com.ecommerce.closetculture.payload.collectionstore;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class UpdCollectionDTO {
    
    @NotEmpty
    String collName;

    @NotEmpty
    String type;

    @NotNull
    Long prodId;
}
