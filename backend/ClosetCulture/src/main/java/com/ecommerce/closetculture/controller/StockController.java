package com.ecommerce.closetculture.controller;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.apache.commons.lang3.RandomStringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.multipart.MultipartFile;

import com.ecommerce.closetculture.model.CollectionStore;
import com.ecommerce.closetculture.model.Stock;
import com.ecommerce.closetculture.payload.stock.AddStockDTO;
import com.ecommerce.closetculture.payload.stock.UpdStockDTO;
import com.ecommerce.closetculture.payload.stock.ViewStockDTO;
import com.ecommerce.closetculture.service.CollectionStoreService;
import com.ecommerce.closetculture.service.StockService;
import com.ecommerce.closetculture.util.AppUtils;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@Controller
@RequestMapping("/stock")
@Tag(name = "Stock Controller", description = "to update a stock")
public class StockController {

    @Autowired
    private StockService stockService;

    @Autowired
    private CollectionStoreService collService;

    // ------add some stock---------------------------------------

    @PostMapping("/add/{collId}")
    @Operation(summary = "add some stock")
    @SecurityRequirement(name = "vino")
    public ResponseEntity<?> addStock(@Valid @RequestBody AddStockDTO addStock, @PathVariable Long collId) {

        Optional<CollectionStore> optColl = collService.findById(collId);
        if (!optColl.isPresent()) {
            return ResponseEntity.badRequest().body("there is no such collection exist");
        }
        CollectionStore coll = optColl.get();

        Stock stock = new Stock();
        stock.setSize(addStock.getSize());
        stock.setColor(addStock.getColor());
        stock.setPrice(addStock.getPrice());
        stock.setStock(addStock.getStock());
        stock.setCollection(coll);
        stockService.save(stock);

        return ResponseEntity.ok().body("Stock added successfully :)");
    }

    // ------update a stock---------------------------------------

    @PutMapping("/update/{stockId}")
    @Operation(summary = "update stock")
    @SecurityRequirement(name = "vino")
    public ResponseEntity<?> updateStock(@Valid @RequestBody UpdStockDTO updStock, @PathVariable Long stockId) {

        Optional<Stock> optStock = stockService.findById(stockId);
        if (!optStock.isPresent()) {
            return ResponseEntity.badRequest().body("there is no such collection exist");
        }
        Stock stock = optStock.get();

        Optional<CollectionStore> optColl = collService.findById(updStock.getCollId());
        if (!optColl.isPresent()) {
            return ResponseEntity.badRequest().body("no such Collection exist!");
        }
        CollectionStore coll = optColl.get();

        stock.setSize(updStock.getSize());
        stock.setColor(updStock.getColor());
        stock.setPrice(updStock.getPrice());
        stock.setStock(updStock.getStock());
        stock.setCollection(coll);
        stockService.save(stock);

        return ResponseEntity.ok().body("Stock updated successfully");
    }

    // ------view all stock---------------------------------------

    @GetMapping("/view-all")
    @Operation(summary = "view all Stock (BY ADMIN)")
    public ResponseEntity<?> viewAllStock() {

        List<Stock> stocks = stockService.findAll();
        List<ViewStockDTO> viewStocks = new ArrayList<>();

        if (stocks.isEmpty()) {
            return ResponseEntity.badRequest().body("There is no stock exist");
        }

        for (Stock _stock : stocks) {
            viewStocks.add(new ViewStockDTO(_stock.getStockId(), _stock.getCollection().getCollname(), _stock.getSize(),
                    _stock.getColor(), _stock.getPrice(),
                    _stock.getStock(), _stock.getCollection().getCollId()));
        }

        return ResponseEntity.ok().body(viewStocks);
    }

    // ------view stock by collection id-----------------------------------

    @GetMapping("/view-by/{collId}")
    @Operation(summary = "view stock by Collection id (BY ADMIN)")
    public ResponseEntity<?> viewStockByCollId(@PathVariable Long collId) {

        List<Stock> stocks = stockService.getStocksByCollectionId(collId);
        List<ViewStockDTO> viewStocks = new ArrayList<>();

        if (stocks.isEmpty()) {
            return ResponseEntity.badRequest().body("there is no collection exist");
        }

        for (Stock _stock : stocks) {
            viewStocks.add(new ViewStockDTO(_stock.getStockId(), _stock.getCollection().getCollname(), _stock.getSize(),
                    _stock.getColor(), _stock.getPrice(),
                    _stock.getStock(), _stock.getCollection().getCollId()));
        }

        return ResponseEntity.ok().body(viewStocks);
    }

    // ------delete a stock---------------------------------------

    @DeleteMapping("/delete/{stockId}")
    @Operation(summary = "delete a stock (BY ADMIN)")
    @SecurityRequirement(name = "vino")
    public ResponseEntity<?> deleteStock(@PathVariable Long stockId) throws IOException {

        Optional<Stock> optStock = stockService.findById(stockId);
        if (!optStock.isPresent()) {
            return ResponseEntity.badRequest().body("no such Stock exist :(");
        }
        Stock stock = optStock.get();

        // deleting the files
        String dbImgName = stock.getImg();
        String folderPath = AppUtils.getIdFolderPath("stock_images", stock.getCollection().getCollname(), stockId);

        // Delete the image file
        String filePath = folderPath + "\\" + dbImgName;
        Files.deleteIfExists(Paths.get(filePath));

        // Delete the stockId folder (if it's empty)
        Path stockFolder = Paths.get(folderPath);
        try {
            Files.delete(stockFolder); // will throw exception if folder not empty
        } catch (IOException e) {
            System.out.println("Stock image folder not empty or doesn't exist: " + e.getMessage());
        }

        stockService.delete(stock);
        return ResponseEntity.ok().body("Deleted successfully");
    }

    // upload a image to stock

    @PostMapping(value = "/upload-img/{stockId}", consumes = "multipart/form-data")
    @Operation(summary = "upload a img to stock (BY ADMIN)")
    @SecurityRequirement(name = "vino")
    public ResponseEntity<?> uploadImg(@RequestPart MultipartFile file, @PathVariable Long stockId) throws IOException {

        Optional<Stock> optStock = stockService.findById(stockId);
        if (!optStock.isPresent()) {
            return ResponseEntity.badRequest().body("no such Stock exist :(");
        }
        Stock stock = optStock.get();

        String contentType = file.getContentType();
        if (!(contentType.equals("image/png") ||
                contentType.equals("image/jpg") ||
                contentType.equals("image/jpeg"))) {
            return ResponseEntity.badRequest().body("Image type is Invalid!!");
        }

        String originalFileName = file.getOriginalFilename();
        String generatedName = RandomStringUtils.randomAlphabetic(3);
        String dbImgName = generatedName + originalFileName;

        stock.setImg(dbImgName);
        stockService.save(stock);

        String path = AppUtils.getFilePath("stock_images", stock.getCollection().getCollname(), stockId, dbImgName);

        Files.copy(file.getInputStream(), Paths.get(path), StandardCopyOption.REPLACE_EXISTING);

        return ResponseEntity.ok("stock image uploaded");
    }

    // upload a image to stock

    @GetMapping(value = "/download-img/{stockId}")
    @Operation(summary = "download a img from a stock (BY ADMIN)")
    public ResponseEntity<?> downloadImg(@PathVariable Long stockId) throws MalformedURLException, IOException {

        Optional<Stock> optStock = stockService.findById(stockId);
        if (!optStock.isPresent()) {
            return ResponseEntity.badRequest().body("no such Stock exist :(");
        }
        Stock stock = optStock.get();

        if (stock.getImg() == null || stock.getImg().isEmpty()) {
            return ResponseEntity.status(404).body("No image available for this Stock");
        }

        Resource resourceLink = AppUtils.getResourceUrl("stock_images", stock.getCollection().getCollname(), stockId,
                stock.getImg());

        String contentType = Files.probeContentType(resourceLink.getFile().toPath());

        String headerValue = "attachment;filename=" + stock.getImg();

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, headerValue)
                .body(resourceLink);
    }

}
