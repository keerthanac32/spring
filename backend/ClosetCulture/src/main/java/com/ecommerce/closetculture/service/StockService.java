package com.ecommerce.closetculture.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.ecommerce.closetculture.model.Stock;
import com.ecommerce.closetculture.repository.StockRepository;

@Service
public class StockService {

    @Autowired
    private StockRepository stockRepo;

    // ------save a stock-------------------------------------------

    public void save(Stock stock) {
        stockRepo.save(stock);
    }

    // ------find a stock by ID-------------------------------------------

    public Optional<Stock> findById(Long id) {
        return stockRepo.findById(id);
    }

    // ------delete stock-------------------------------------------

    public void delete(Stock stock) {
        stockRepo.delete(stock);
    }

    // ------find all stock-------------------------------------------

    public List<Stock> findAll() {
        return stockRepo.findAll();
    }

    // ------find a stock by collection id------------------------------

    public List<Stock> getStocksByCollectionId(Long collId){
        return stockRepo.findAllByCollection_CollId(collId);
    }

}
