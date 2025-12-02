package com.ecommerce.closetculture.controller;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;

import com.ecommerce.closetculture.model.Account;
import com.ecommerce.closetculture.model.OrderItem;
import com.ecommerce.closetculture.model.Stock;
import com.ecommerce.closetculture.payload.cart.AddQuanityDTO;
import com.ecommerce.closetculture.payload.cart.ViewCartDTO;
import com.ecommerce.closetculture.service.AccountService;
import com.ecommerce.closetculture.service.OrderItemService;
import com.ecommerce.closetculture.service.StockService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;

@Controller
@RequestMapping("/cart")
@SecurityRequirement(name = "vino")
@Tag(name = "Cart Controller", description = "Cart related Operations")
public class CartController {

    @Autowired
    private AccountService accService;

    @Autowired
    private StockService stockService;

    @Autowired
    private OrderItemService ordItemService;

    // ------ add cart --------------------

    @PostMapping("/add/{stockId}")
    @Operation(summary = "add collection to cart")
    public ResponseEntity<?> addCart(@PathVariable Long stockId, @RequestBody AddQuanityDTO addQuanity, Authentication authentication) {

        Optional<Account> optAcc = accService.findByEmail(authentication.getName());
        if (!optAcc.isPresent()) {
            return ResponseEntity.badRequest().body("there is no such Account exist");
        }
        Account acc = optAcc.get();

        Optional<Stock> optStock = stockService.findById(stockId);
        if (!optStock.isPresent()) {
            return ResponseEntity.badRequest().body("there is no such Stock exist");
        }
        Stock stock = optStock.get();

        // cheching stock is already in stock-----------------------

        boolean alreadyInCart = acc.getCart().stream()
                .anyMatch(item -> item.getStock().getStockId().equals(stock.getStockId()) && item.getInCart());

        if (alreadyInCart) {
            return ResponseEntity.badRequest().body("Stock already added to you cart");
        }

        // ------- add stock to the cart here -------------------------
        OrderItem item = new OrderItem();
        item.setAccount(acc);
        item.setQuantity(addQuanity.getQuantity());
        item.setStock(stock);
        item.setInCart(true);

        ordItemService.save(item);

        return ResponseEntity.ok().body("Stock added to your cart successfully");
    }

    // ------ add quanity to a cart --------------------

    @PutMapping("/add-quantity/{stockId}")
    @Operation(summary = "add quanity to a cart")
    public ResponseEntity<?> updateCart(@PathVariable Long stockId, Authentication authentication,
            @RequestBody AddQuanityDTO addQuantity) {

        Optional<Account> optAcc = accService.findByEmail(authentication.getName());
        if (!optAcc.isPresent()) {
            return ResponseEntity.badRequest().body("there is no such Account exist");
        }
        Account acc = optAcc.get();

        OrderItem ordItem = acc.getCart().stream()
                .filter(item -> item.getStock().getStockId().equals(stockId) && item.getInCart())
                .findFirst()
                .orElse(null);

        ordItem.setQuantity(addQuantity.getQuantity());
        ordItemService.save(ordItem);

        return ResponseEntity.ok().body("Quanity Updated!");
    }

    // ------ view the cart --------------------------------

    @GetMapping("/view")
    @Operation(summary = "view your cart")
    public ResponseEntity<?> viewCart(Authentication auth) {

        Optional<Account> optAcc = accService.findByEmail(auth.getName());
        if (!optAcc.isPresent()) {
            return ResponseEntity.badRequest().body("there is no such Account exist");
        }
        Account acc = optAcc.get();

        List<ViewCartDTO> viewCart = new ArrayList<>();

        for (OrderItem item : acc.getCart()) {
            if (item.getInCart()) {
                viewCart.add(new ViewCartDTO(
                        item.getStock().getStockId(),
                        item.getStock().getCollection().getCollname(),
                        item.getStock().getCollection().getCollType(),
                        item.getStock().getSize(),
                        item.getStock().getColor(),
                        item.getStock().getPrice(),
                        item.getStock().getStock(),
                        item.getQuantity()));
            }
        }

        return ResponseEntity.ok(viewCart);
    }

    // ------ remove a cart ---------------

    @DeleteMapping("/remove/{stockId}")
    @Operation(summary = "remove stock from cart")
    public ResponseEntity<?> removeCart(@PathVariable Long stockId, Authentication authentication) {

        Optional<Account> optAcc = accService.findByEmail(authentication.getName());
        if (!optAcc.isPresent()) {
            return ResponseEntity.badRequest().body("there is no such Account exist");
        }
        Account acc = optAcc.get();

        List<OrderItem> cart = new ArrayList<>();
        for (OrderItem item : acc.getCart()) {
            if(item.getInCart()){
                cart.add(item);
            }
        }

        for (OrderItem item : cart) {
                if (item.getStock().getStockId() == stockId){
                    item.setInCart(false);
                    ordItemService.save(item);
                    accService.save(acc);
                    return ResponseEntity.ok().body("Cart item removed successfully.");
                }
        }
        return ResponseEntity.badRequest().body("Item not found in cart.");
        
    }

    // ------ clear your cart ----------------------------

    @DeleteMapping("/delete")
    @Operation(summary = "clear your cart")
    public ResponseEntity<?> clearCart(Authentication authentication) {

        Optional<Account> optAcc = accService.findByEmail(authentication.getName());
        if (!optAcc.isPresent()) {
            return ResponseEntity.badRequest().body("there is no such Account exist");
        }
        Account acc = optAcc.get();

        if(acc.getCart().isEmpty()){
            return ResponseEntity.badRequest().body("Nothing to clear in your cart");
        }

        for (OrderItem item : acc.getCart()) {
            if (item.getInCart()){
                item.setInCart(false);
                ordItemService.save(item);
            }
        }
        accService.save(acc);
        return ResponseEntity.ok().body("Your cart is cleared!");
    }

}