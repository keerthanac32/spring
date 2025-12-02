package com.ecommerce.closetculture.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.ecommerce.closetculture.model.CollectionStore;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

@Repository
public interface CollectionStoreRepository extends JpaRepository<CollectionStore, Long> {

    List<CollectionStore> findByProduct_ProdId(Long productId);

    //----------- these all for the collection filter and pagination -------------------------------
    // ---------- filter collection by all (size,color,price) --------------------------------------
    @Query("SELECT DISTINCT s.collection FROM Stock s WHERE s.size = :size AND s.color = :color AND s.price BETWEEN :min AND :max")
    Page<CollectionStore> filterCollection(
            @Param("size") String size,
            @Param("color") String color,
            @Param("min") int min,
            @Param("max") int max,
            Pageable pageable);

    // ---------- filter collection by (color,price) --------------------------------------
    @Query("SELECT DISTINCT s.collection FROM Stock s WHERE s.color = :color AND s.price BETWEEN :min AND :max")
    Page<CollectionStore> filterByColorAndPrice(
        @Param("color") String color,
        @Param("min") int min,
        @Param("max") int max,
        Pageable pageable
    );

    // ---------- filter collection by (size,price) --------------------------------------
    @Query("SELECT DISTINCT s.collection FROM Stock s WHERE s.size = :size AND s.price BETWEEN :min AND :max")
    Page<CollectionStore> filterBySizeAndPrice(
        @Param("size") String size,
        @Param("min") int min,
        @Param("max") int max,
        Pageable pageable
    );

    // ---------- filter collection by (price) --------------------------------------
    @Query("SELECT DISTINCT s.collection FROM Stock s WHERE s.price BETWEEN :min AND :max")
    Page<CollectionStore> filterByPrice(
        @Param("min") int min,
        @Param("max") int max,
        Pageable pageable
    );


    //----------- these all for the product's collection filter and pagination -------------------------------
    // ---------- filter product's collection by all (size,color,price) --------------------------------------
    @Query("SELECT DISTINCT  s.collection FROM Stock s WHERE s.size = :size AND s.color = :color AND s.price BETWEEN :min AND :max AND s.collection.product.prodId = :prodId")
    Page<CollectionStore> filterByAllPrd(
        @Param("size") String size,
        @Param("color") String color,
        @Param("min") int min,
        @Param("max") int max,
        @Param("prodId") Long prodId,
        Pageable pageable
    );

    // ---------- filter product's collection by (size,price) --------------------------------------
    @Query("SELECT DISTINCT s.collection FROM Stock s WHERE s.size = :size AND s.price BETWEEN :min AND :max AND s.collection.product.prodId = :prodId")
    Page<CollectionStore> filterBySizeAndPricePrd(
        @Param("size") String size,
        @Param("min") int min,
        @Param("max") int max,
        @Param("prodId") Long prodId,
        Pageable pageable
    );

    // ---------- filter product's collection by (color,price) --------------------------------------
    @Query("SELECT DISTINCT  s.collection FROM Stock s WHERE s.color = :color AND s.price BETWEEN :min AND :max AND s.collection.product.prodId = :prodId")
    Page<CollectionStore> filterByColorAndPricePrd(
        @Param("color") String color,
        @Param("min") int min,
        @Param("max") int max,
        @Param("prodId") Long prodId,
        Pageable pageable
    );

    // ---------- filter product's collection by (price) --------------------------------------
    @Query("SELECT DISTINCT s.collection FROM Stock s WHERE s.price BETWEEN :min AND :max AND s.collection.product.prodId = :prodId")
    Page<CollectionStore> filterByPricePrd(
        @Param("min") int min,
        @Param("max") int max,
        @Param("prodId") Long prodId,
        Pageable pageable
    );

}
