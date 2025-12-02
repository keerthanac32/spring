package com.ecommerce.closetculture.controller;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;

import com.ecommerce.closetculture.model.Product;
import com.ecommerce.closetculture.payload.product.AddProductDTO;
import com.ecommerce.closetculture.payload.product.UpdateProductDTO;
import com.ecommerce.closetculture.payload.product.ViewProductDTO;
import com.ecommerce.closetculture.service.ProductService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@Controller
@RequestMapping("/product")
@Tag(name = "Product Controller", description = "for product related operations")
public class ProductController {

    @Autowired
    private ProductService prodService;

    // ---------------add a product-----------------------------

    @PostMapping("/add")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "add a product (BY ADMIN)")
    public ResponseEntity<?> addProduct(@Valid @RequestBody AddProductDTO addProduct) {

        try {
            Product prod = new Product();
            prod.setProdName(addProduct.getProdName());
            prod.setPriceRange(addProduct.getPriceRange());
            prodService.save(prod);
        } catch (Exception err) {
            return ResponseEntity.badRequest().body("product desn't added :(");
        }
        return ResponseEntity.ok().body("product added successfully :)");

    }

    // ---------------view all product-----------------------------

    @GetMapping("/view-all")
    @Operation(summary = "view all product")
    public ResponseEntity<?> viewAllProduct() {

        List<Product> products = prodService.findAll();
        List<ViewProductDTO> viewProducts = new ArrayList<>();

        if (products.isEmpty()) {
            return ResponseEntity.badRequest().body("There is no product exist");
        }

        for (Product prod : products) {
            viewProducts.add(new ViewProductDTO(prod.getProdId(), prod.getProdName(), prod.getPriceRange()));
        }

        return ResponseEntity.ok().body(viewProducts);
    }

    // ---------------view product by id-----------------------------
    @GetMapping("/view-by/{prodId}")
    @Operation(summary = "view product by id (BY ADMIN)")
    public ResponseEntity<?> viewProductById(@PathVariable Long prodId){
        Optional<Product> optProd = prodService.findById(prodId);
        if (!optProd.isPresent()) {
            return ResponseEntity.badRequest().body("no such product exist :(");
        }
        Product prod = optProd.get();

        ViewProductDTO viewProduct = new ViewProductDTO(prod.getProdId(), prod.getProdName(), prod.getPriceRange());

        return ResponseEntity.ok().body(viewProduct);
    }

    // ---------------update product by id-----------------------------

    @PutMapping("/update/{prodId}")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "update a product (BY ADMIN)")
    public ResponseEntity<?> updateProduct(@PathVariable Long prodId, @Valid @RequestBody UpdateProductDTO updateProd) {

        Optional<Product> optProd = prodService.findById(prodId);
        if (!optProd.isPresent()) {
            return ResponseEntity.badRequest().body("no such product exist :(");
        }

        Product prod = optProd.get();
        prod.setProdName(updateProd.getProdName());
        prod.setPriceRange(updateProd.getPriceRange());
        prodService.save(prod);

        return ResponseEntity.ok().body("Updated successfully :)");
    }

    // ---------------delete product by id-----------------------------

    @DeleteMapping("/delete/{prodId}")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "delete a product (BY ADMIN)")
    public ResponseEntity<?> deleteProduct(@PathVariable Long prodId) {

        Optional<Product> optProd = prodService.findById(prodId);
        if (!optProd.isPresent()) {
            return ResponseEntity.badRequest().body("no such product exist :(");
        }

        prodService.delete(optProd.get());
        return ResponseEntity.ok().body("Deleted successfully");
    }

}
