package com.ecommerce.closetculture.payload.collectionstore;

import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AddCollectionDTO {

    @NotEmpty
    String collName;

    @NotEmpty
    String type;
}
