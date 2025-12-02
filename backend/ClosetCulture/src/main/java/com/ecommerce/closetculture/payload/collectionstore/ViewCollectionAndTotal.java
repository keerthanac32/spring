package com.ecommerce.closetculture.payload.collectionstore;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ViewCollectionAndTotal {

    List<ViewCollectionDTO> collections;

    Long total;
}
