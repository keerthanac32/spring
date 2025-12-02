package com.ecommerce.closetculture.controller;

import java.io.IOException;
import java.net.MalformedURLException;
import org.springframework.http.HttpHeaders;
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
import org.springframework.data.domain.Page;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import com.ecommerce.closetculture.model.CollectionStore;
import com.ecommerce.closetculture.model.Product;
import com.ecommerce.closetculture.payload.collectionstore.AddCollectionDTO;
import com.ecommerce.closetculture.payload.collectionstore.UpdCollectionDTO;
import com.ecommerce.closetculture.payload.collectionstore.ViewCollectionAndTotal;
import com.ecommerce.closetculture.payload.collectionstore.ViewCollectionDTO;
import com.ecommerce.closetculture.service.CollectionStoreService;
import com.ecommerce.closetculture.service.ProductService;
import com.ecommerce.closetculture.util.AppUtils;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.multipart.MultipartFile;

@Controller
@RequestMapping("/collection")
@Tag(name = "Collection Controller", description = "for collection related operations")
public class CollectionStoreController {

    @Autowired
    private CollectionStoreService collService;

    @Autowired
    private ProductService prodService;

    // ----------add a collection-----------------------------------------------

    @PostMapping("/add/{prodId}")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "add a collection (BY ADMIN)")
    public ResponseEntity<?> addCollection(@Valid @RequestBody AddCollectionDTO addcoll, @PathVariable Long prodId) {

        Optional<Product> optProd = prodService.findById(prodId);
        if (!optProd.isPresent()) {
            return ResponseEntity.badRequest().body("Product id does not exist!");
        }

        CollectionStore coll = new CollectionStore();
        coll.setCollname(addcoll.getCollName());
        coll.setCollType(addcoll.getType());
        coll.setProduct(optProd.get());
        collService.save(coll);

        return ResponseEntity.ok().body("Collection added successfully :)");
    }

    // ----------update a collection by id------------------------------------

    @PutMapping("/update/{collId}")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "update a collection by id (BY ADMIN)")
    public ResponseEntity<?> updateCollection(@Valid @RequestBody UpdCollectionDTO updcoll,
            @PathVariable Long collId) {

        Optional<CollectionStore> optColl = collService.findById(collId);
        if (!optColl.isPresent()) {
            return ResponseEntity.badRequest().body("Collection does not exist!!");
        }

        Optional<Product> optProd = prodService.findById(updcoll.getProdId());
        if (!optProd.isPresent()) {
            return ResponseEntity.badRequest().body("Product does not exist!!");
        }

        CollectionStore coll = optColl.get();
        coll.setCollname(updcoll.getCollName());
        coll.setCollType(updcoll.getType());
        coll.setProduct(optProd.get());

        collService.save(coll);

        return ResponseEntity.ok().body("collection updated successfully :)");
    }

    // ----------view all collection------------------------------------

    @GetMapping("/view-all")
    @Operation(summary = "view all collection")
    public ResponseEntity<?> viewAllCollection() {
        List<CollectionStore> collections = collService.findAll();
        List<ViewCollectionDTO> viewCollection = new ArrayList<>();

        if (collections.isEmpty()) {
            return ResponseEntity.badRequest().body("there is no collection exist");
        }

        for (CollectionStore coll : collections) {
            viewCollection
                    .add(new ViewCollectionDTO(coll.getCollId(), coll.getCollname(), coll.getCollType(), coll.getImg(),
                            coll.getProduct().getProdId()));
        }

        return ResponseEntity.ok().body(viewCollection);
    }

    // ----------view collection by product ID------------------------------------

    @GetMapping("/view-by-prodid/{prodId}")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "view collection by product id (BY ADMIN)")
    public ResponseEntity<?> viewCollectionByProdId(@PathVariable Long prodId) {

        List<CollectionStore> collections = collService.getCollectionsByProductId(prodId);
        List<ViewCollectionDTO> viewCollection = new ArrayList<>();

        if (collections.isEmpty()) {
            return ResponseEntity.badRequest().body("there is no collection exist");
        }

        for (CollectionStore coll : collections) {
            viewCollection
                    .add(new ViewCollectionDTO(coll.getCollId(), coll.getCollname(), coll.getCollType(), coll.getImg(),
                            coll.getProduct().getProdId()));
        }

        return ResponseEntity.ok().body(viewCollection);
    }

    // ----------view collection by collection ID---------------------------

    @GetMapping("/view-by-collid/{collId}")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "view collection by collection id (BY ADMIN)")
    public ResponseEntity<?> viewCollectionByCollId(@PathVariable Long collId) {

        Optional<CollectionStore> optColl = collService.findById(collId);
        if (!optColl.isPresent()) {
            return ResponseEntity.badRequest().body("no such Collection exist!");
        }
        CollectionStore coll = optColl.get();

        ViewCollectionDTO viewCollection = new ViewCollectionDTO(coll.getCollId(), coll.getCollname(),
                coll.getCollType(), coll.getImg(), coll.getProduct().getProdId());

        return ResponseEntity.ok().body(viewCollection);
    }

    // ----------pagination for collection--------------------------------------

    @GetMapping("/pagination")
    @Operation(summary = "pagination for collection")
    public ResponseEntity<?> collectionPagination(@RequestParam(defaultValue = "0") int pageNo,
            @RequestParam(defaultValue = "8") int collPerPage) {

        Page<CollectionStore> paginationCollections = collService.Pagination(pageNo, collPerPage);

        List<ViewCollectionDTO> viewCollections = new ArrayList<>();

        paginationCollections.map(coll -> viewCollections.add(
                new ViewCollectionDTO(
                        coll.getCollId(),
                        coll.getCollname(),
                        coll.getCollType(),
                        coll.getImg(),
                        coll.getProduct().getProdId())));

        Long total = paginationCollections.getTotalElements();

        ViewCollectionAndTotal viewCollectionAndTotal = new ViewCollectionAndTotal(viewCollections, total);

        return ResponseEntity.ok().body(viewCollectionAndTotal);
    }

    // ------ view collection by filters and pagination
    // -----------------------------------

    @GetMapping("/filter")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "view collection after filtered")
    public ResponseEntity<?> filteration(
            @RequestParam(defaultValue = "ALL") String size,
            @RequestParam(defaultValue = "ALL") String color,
            @RequestParam(defaultValue = "0") int min,
            @RequestParam(defaultValue = "9999") int max,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "8") int collPerPage) {

        Page<CollectionStore> collection;
        List<ViewCollectionDTO> viewCollection = new ArrayList<>();

        if (size.equalsIgnoreCase("ALL") && color.equalsIgnoreCase("ALL")) {
            collection = collService.getCollectionsByPrice(min, max, page, collPerPage);
        } else if (size.equalsIgnoreCase("ALL") && !color.equalsIgnoreCase("ALL")) {
            collection = collService.getCollectionsByColorAndPrice(color, min, max, page, collPerPage);
        } else if (!size.equalsIgnoreCase("ALL") && color.equalsIgnoreCase("ALL")) {
            collection = collService.getCollectionsBySizeAndPrice(size, min, max, page, collPerPage);
        } else {
            collection = collService.getCollectionsByAll(size, color, min, max, page, collPerPage);
        }

        for (CollectionStore coll : collection) {
            viewCollection.add(
                    new ViewCollectionDTO(
                            coll.getCollId(),
                            coll.getCollname(),
                            coll.getCollType(),
                            coll.getImg(),
                            coll.getProduct().getProdId()));
        }

        ViewCollectionAndTotal viewCollectionAndTotal = new ViewCollectionAndTotal(viewCollection,
                collection.getTotalElements());

        return ResponseEntity.ok().body(viewCollectionAndTotal);
    }

    // ---- filter and pagination for collection only for particular produc -----

    @GetMapping("/filter-pagination/{prodId}")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "view collection after filtered by product")
    public ResponseEntity<?> filterForProduct(
            @PathVariable Long prodId,
            @RequestParam(defaultValue = "ALL") String size,
            @RequestParam(defaultValue = "ALL") String color,
            @RequestParam(defaultValue = "0") int min,
            @RequestParam(defaultValue = "9999") int max,
            @RequestParam(defaultValue = "0") int pageNo,
            @RequestParam(defaultValue = "8") int collPerPage) {

        Page<CollectionStore> collections;
        List<ViewCollectionDTO> collectionsForProduct = new ArrayList<>();

        if (size.equalsIgnoreCase("ALL") && color.equalsIgnoreCase("ALL")) {
            collections = collService.getCollectionByPriceProd(prodId, min, max, pageNo, collPerPage);
        } else if (size.equalsIgnoreCase("ALL") && !color.equalsIgnoreCase("ALL")) {
            collections = collService.getCollectionByColorAndPriceProd(prodId, color, min, max, pageNo, collPerPage);
        } else if (!size.equalsIgnoreCase("ALL") && color.equalsIgnoreCase("ALL")) {
            collections = collService.getCollectionBySizeAndPriceProd(prodId, size, min, max, pageNo, collPerPage);
        } else {
            collections = collService.getCollectionByAllProd(prodId, size, color, min, max, pageNo, collPerPage);
        }

        for (CollectionStore coll : collections.getContent()) {

            collectionsForProduct.add(
                    new ViewCollectionDTO(
                            coll.getCollId(),
                            coll.getCollname(),
                            coll.getCollType(),
                            coll.getImg(), prodId));
        }

        if (collectionsForProduct.isEmpty()) {
            return ResponseEntity.badRequest().body("There is no such filter exist");
        }

        ViewCollectionAndTotal viewCollectionAndTotal = new ViewCollectionAndTotal(collectionsForProduct,
                collections.getTotalElements());

        return ResponseEntity.ok().body(viewCollectionAndTotal);
    }

    // ---------- delete all collection ------------------------------------

    @DeleteMapping("/delete/{collId}")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "add a collection (BY ADMIN)")
    public ResponseEntity<?> deleteCollection(@PathVariable Long collId) {

        Optional<CollectionStore> optColl = collService.findById(collId);
        if (!optColl.isPresent()) {
            return ResponseEntity.badRequest().body("no such Collection exist :(");
        }

        CollectionStore coll = optColl.get();
        String collName = coll.getCollname();

        try {
            // Delete stock_images/{collName}/
            Path stockFolder = Paths.get(AppUtils.getCollectionFolderPath("stock_images", collName));
            AppUtils.deleteDirectoryRecursively(stockFolder);

            // Delete entire collection_images/{collName}/
            Path collectionFolder = Paths.get(AppUtils.getCollectionFolderPath("collection_images", collName));
            AppUtils.deleteDirectoryRecursively(collectionFolder);

        } catch (IOException e) {
            return ResponseEntity.internalServerError().body("Error deleting image folders: " + e.getMessage());
        }

        // Finally delete collection record from DB
        collService.delete(optColl.get());
        return ResponseEntity.ok().body("Deleted successfully");
    }

    // ----------add image to a collection------------------------------------

    @PostMapping(value = "/upload/{collId}", consumes = "multipart/form-data")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "upload a image collection (BY ADMIN)")
    public ResponseEntity<?> uploadImage(@PathVariable Long collId, MultipartFile file)
            throws MalformedURLException, IOException {

        Optional<CollectionStore> optColl = collService.findById(collId);
        if (!optColl.isPresent()) {
            return ResponseEntity.badRequest().body("no such Collection exist :(");
        }
        CollectionStore coll = optColl.get();

        String contentType = file.getContentType();

        if (!(contentType.equals("image/png")
                || contentType.equals("image/jpg")
                || contentType.equals("image/jpeg"))) {
            return ResponseEntity.badRequest().body("Invalid Image");
        }

        String originalName = file.getOriginalFilename();
        String generatedName = RandomStringUtils.randomAlphabetic(3);
        String dbName = generatedName + originalName;

        coll.setImg(dbName);
        collService.save(coll);

        String path = AppUtils.getFilePath("collection_images", coll.getCollname(), collId, dbName);
        Files.copy(file.getInputStream(), Paths.get(path), StandardCopyOption.REPLACE_EXISTING);

        return ResponseEntity.ok().body("collection image uploaded");
    }

    // ----------download image from a collection------------------------------

    @GetMapping("/download/{collId}")
    @Operation(summary = "download a image from collection")
    public ResponseEntity<?> downloadImage(@PathVariable Long collId) throws MalformedURLException, IOException {

        Optional<CollectionStore> optColl = collService.findById(collId);
        if (!optColl.isPresent()) {
            return ResponseEntity.badRequest().body("no such Collection exist :(");
        }
        CollectionStore coll = optColl.get();

        if (coll.getImg() == null || coll.getImg().isEmpty()) {
            return ResponseEntity.status(404).body("No image available for this collection");
        }

        Resource resource = AppUtils.getResourceUrl("collection_images", coll.getCollname(), collId, coll.getImg());

        String contentType = Files.probeContentType(resource.getFile().toPath());

        String headerValue = "attachment;filename=" + coll.getImg();

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, headerValue)
                .body(resource);
    }

}
