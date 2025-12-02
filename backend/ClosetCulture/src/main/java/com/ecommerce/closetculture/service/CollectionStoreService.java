package com.ecommerce.closetculture.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.ecommerce.closetculture.model.CollectionStore;
import com.ecommerce.closetculture.repository.CollectionStoreRepository;

@Service
public class CollectionStoreService {

    @Autowired
    private CollectionStoreRepository collRepo;

    // ----------save a collection-------------------------------------------------

    public void save(CollectionStore coll) {
        collRepo.save(coll);
    }

    // ----------find a collection by id--------------------------------------

    public Optional<CollectionStore> findById(Long id) {
        return collRepo.findById(id);
    }

    // ----------find all collection--------------------------------------

    public List<CollectionStore> findAll() {
        return collRepo.findAll();
    }

    // ----------delete a collection--------------------------------------

    public void delete(CollectionStore coll) {
        collRepo.delete(coll);
    }

    // ----------view collection by product id--------------------------------------

    public List<CollectionStore> getCollectionsByProductId(Long prodId) {
        return collRepo.findByProduct_ProdId(prodId);
    }

    // ----------view collection by product id--------------------------------------
    
    public Page<CollectionStore> Pagination(int pageNo, int collPerPage){
        return collRepo.findAll(PageRequest.of(pageNo, collPerPage));
    }

    //----------- these all for the collection filter and pagination -------------------------------
    // ---------- filter collection by all (size,color,price) --------------------------------------

    public Page<CollectionStore> getCollectionsByAll(String size,String color,int min, int max, int pageNumber, int collPerPage) {
        Pageable pageable = PageRequest.of(pageNumber, collPerPage);
        return collRepo.filterCollection(size, color,min ,max, pageable);
    }

    // ---------- filter collection by (color,price) --------------------------------------

    public Page<CollectionStore> getCollectionsByColorAndPrice(String color, int min, int max, int pageNumber, int collPerPage){
        Pageable pageable = PageRequest.of(pageNumber, collPerPage);
        return collRepo.filterByColorAndPrice(color, min ,max, pageable);
    }

    // ---------- filter collection by (size,price) --------------------------------------

    public Page<CollectionStore> getCollectionsBySizeAndPrice(String size, int min, int max, int pageNumber, int collPerPage) {
        Pageable pageable = PageRequest.of(pageNumber, collPerPage);
        return collRepo.filterBySizeAndPrice(size, min, max, pageable);
    }

    // ---------- filter collection by (price) --------------------------------------

    public Page<CollectionStore> getCollectionsByPrice(int min, int max, int pageNumber, int collPerPage) {
        Pageable pageable = PageRequest.of(pageNumber, collPerPage);
        return collRepo.filterByPrice(min ,max, pageable);
    }

    //----------- these all for the product's collection filter and pagination -------------------------------
    // ---------- filter product's collection by all (size,color,price) --------------------------------------
    public Page<CollectionStore> getCollectionByAllProd(Long prodId, String size, String color, int min, int max, int pageNumber, int collPerPage){
        Pageable pageable = PageRequest.of(pageNumber, collPerPage);
        return collRepo.filterByAllPrd(size, color, min, max, prodId, pageable);
    }

    // ---------- filter product's collection by (size,price) --------------------------------------
    public Page<CollectionStore> getCollectionBySizeAndPriceProd(Long prodId, String size, int min, int max, int pageNumber, int collPerPage){
        Pageable pageable = PageRequest.of(pageNumber, collPerPage);
        return collRepo.filterBySizeAndPricePrd(size, min, max, prodId, pageable);
    }

    // ---------- filter product's collection by (color,price) --------------------------------------
    public Page<CollectionStore> getCollectionByColorAndPriceProd(Long prodId, String color, int min, int max, int pageNumber, int collPerPage){
        Pageable pageable = PageRequest.of(pageNumber, collPerPage);
        return collRepo.filterByColorAndPricePrd(color, min, max, prodId, pageable);
    }

    // ---------- filter product's collection by (price) --------------------------------------
    public Page<CollectionStore> getCollectionByPriceProd(Long prodId, int min, int max, int pageNumber, int collPerPage){
        Pageable pageable = PageRequest.of(pageNumber, collPerPage);
        return collRepo.filterByPricePrd(min, max, prodId, pageable);
    }
    
}
