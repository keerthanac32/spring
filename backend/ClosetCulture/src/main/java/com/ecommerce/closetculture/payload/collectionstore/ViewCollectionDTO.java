package com.ecommerce.closetculture.payload.collectionstore;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ViewCollectionDTO {

    Long collId;

    String collName;

    String type;

    String img;

    Long prodId;
}
