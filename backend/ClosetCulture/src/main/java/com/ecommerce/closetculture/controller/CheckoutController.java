package com.ecommerce.closetculture.controller;

import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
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
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;

import com.ecommerce.closetculture.model.Account;
import com.ecommerce.closetculture.model.Order;
import com.ecommerce.closetculture.model.OrderItem;
import com.ecommerce.closetculture.model.Stock;
import com.ecommerce.closetculture.payload.order.AddCartOrderDTO;
import com.ecommerce.closetculture.payload.order.AddOrderDTO;
import com.ecommerce.closetculture.payload.order.ViewOrderDTO;
import com.ecommerce.closetculture.service.AccountService;
import com.ecommerce.closetculture.service.EmailService;
import com.ecommerce.closetculture.service.OrderService;
import com.ecommerce.closetculture.service.StockService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@Controller
@RequestMapping("/checkout")
@Tag(name = "Checkout Controller", description = "order related operations")
public class CheckoutController {

    @Autowired
    private AccountService accService;

    @Autowired
    private StockService stockService;

    @Autowired
    private OrderService ordService;

    @Autowired
    private EmailService emailService;

    // ------ Place order ------------------------------------

    @PostMapping("/order/{stockId}")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "place your order here")
    public ResponseEntity<?> addOrder(@PathVariable Long stockId,
            @Valid @RequestBody AddOrderDTO addOrd, Authentication authentication) {

        Optional<Account> optAcc = accService.findByEmail(authentication.getName());
        if (!optAcc.isPresent()) {
            return ResponseEntity.badRequest().body("there is no such Account exist");
        }
        Account acc = optAcc.get();

        Optional<Stock> optStock = stockService.findById(stockId);
        if (!optStock.isPresent()) {
            return ResponseEntity.badRequest().body("there is no Stock available");
        }
        Stock stock = optStock.get();

        if (stock.getStock() < addOrd.getQuantity()) {
            return ResponseEntity.badRequest().body("Stock not available");
        }

        // ------ for time -------------------------------------------------

        ZoneId zone = ZoneId.of("Asia/Kolkata");
        ZonedDateTime now = Instant.now().atZone(zone);

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd-MM-yyyy | hh:mm");

        String orderedAt = formatter.format(now);
        String deliveryAt = formatter.format(now.plus(2, ChronoUnit.DAYS));

        // ------ Order -----------------------------------------------

        Order order = new Order();
        order.setBuyerName(acc.getName());
        order.setOrdAt(orderedAt);
        order.setDeliveryAt(deliveryAt);
        order.setPaymentType(addOrd.getPaymentType());
        order.setOrdAddress(addOrd.getOrdAddress());
        order.setPhNum(addOrd.getPhNum());
        order.setPrice(stock.getPrice());
        order.setAccount(acc);
        

        // ------ OrderItem --------------------------------------------

        OrderItem ordItem = new OrderItem();
        ordItem.setInCart(false);
        ordItem.setQuantity(addOrd.getQuantity());
        ordItem.setStock(stock);
        ordItem.setOrder(order);
        ordItem.setAccount(acc);
        order.getOrderItems().add(ordItem);
        ordService.save(order);

        // ------ reduce stock --------------------------------------------

        stock.setStock(stock.getStock() - addOrd.getQuantity());
        stockService.save(stock);

        // ------ sending ordered mail -------------------------------------

        emailService.sendOrderMail(acc.getEmail(), "Closet Culture", order);

        return ResponseEntity.ok().body("Order placed successfully");
    }

    // ------ Place cart order ------------------------------------

    @PostMapping("/order-cart")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "place your cart orders here")
    public ResponseEntity<?> addCartOrder(@RequestBody AddCartOrderDTO addOrder, Authentication authentication) {

        Optional<Account> optAcc = accService.findByEmail(authentication.getName());
        if (!optAcc.isPresent()) {
            return ResponseEntity.badRequest().body("there is no such Account exist");
        }
        Account acc = optAcc.get();

        // ------ for time -------------------------------------------------

        ZoneId zone = ZoneId.of("Asia/Kolkata");
        ZonedDateTime now = Instant.now().atZone(zone);

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd-MM-yyyy | hh:mm");

        String orderedAt = formatter.format(now);
        String deliveryAt = formatter.format(now.plus(2, ChronoUnit.DAYS));

        Long totalPrice = 0L;
        Order order = new Order();

        List<OrderItem> cart = new ArrayList<>();
        for (OrderItem item : acc.getCart()) {
            if(item.getInCart()){
                cart.add(item);
            }
        }

        if(cart.isEmpty()){
            return ResponseEntity.badRequest().body("Your Cart is empty");
        }

        // for stock availability check
        for (OrderItem item : cart) {
                Stock stock = item.getStock();

                if (stock.getStock() == 0) {
                    return ResponseEntity.badRequest().body("No stock available in " + stock.getCollection().getCollname());
                }

                if (stock.getStock() < item.getQuantity()) {
                    return ResponseEntity.badRequest().body(
                            "only " + stock.getStock() + " stocks available in " + stock.getCollection().getCollname());
                }
        }

        for (OrderItem item : cart) {

            // reducing stock
            Stock stock = item.getStock();
            stock.setStock(stock.getStock() - item.getQuantity());

            // prepare ordering
            item.setOrder(order); // setting same orderId for each orderItem
            order.getOrderItems().add(item); // adding list<orderItem> in that order
            totalPrice += item.getStock().getPrice() * item.getQuantity();

            //setting false for cart
            item.setInCart(false);
        }

        // other order details
        order.setBuyerName(acc.getName());
        order.setOrdAt(orderedAt);
        order.setDeliveryAt(deliveryAt);
        order.setPaymentType(addOrder.getPaymentType());
        order.setOrdAddress(addOrder.getOrdAddress());
        order.setPhNum(addOrder.getPhNum());
        order.setPrice(totalPrice);

        order.setAccount(acc); // add accId in order
        acc.getOrders().add(order); // adding list<order> in account

        ordService.save(order);

        // email sending here
        emailService.sendOrderMail(acc.getEmail(), "Closet Culture", order);

        return ResponseEntity.ok().body("Order placed successfully");
    }

    // ------ view Placed order ------------------------------------

    @GetMapping("/view")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "view your order here")
    public ResponseEntity<?> viewOrder(Authentication authentication) {

        Optional<Account> optAcc = accService.findByEmail(authentication.getName());
        if (!optAcc.isPresent()) {
            return ResponseEntity.badRequest().body("there is no such Account exist");
        }
        Account acc = optAcc.get();

        List<ViewOrderDTO> orders = new ArrayList<>();

        for (Order _order : acc.getOrders()) {
            for (OrderItem item : _order.getOrderItems()) {
                orders.add(new ViewOrderDTO(_order.getOrdId(),
                        item.getStock().getCollection().getCollname(),
                        item.getQuantity(),
                        _order.getDeliveryAt()));
            }

        }

        return ResponseEntity.ok().body(orders);
    }

    // ------ cancel the order ------------------------------------

    @DeleteMapping("/cancel/{ordId}")
    @SecurityRequirement(name = "vino")
    @Operation(summary = "cancel your order here")
    public ResponseEntity<?> cancelOrder(@PathVariable Long ordId) {

        Optional<Order> optOrder = ordService.findById(ordId);
        if (!optOrder.isPresent()) {
            return ResponseEntity.badRequest().body("no such order available");
        }
        Order order = optOrder.get();

        // ------ to reassign the stock -----------------------------

        for (OrderItem items : order.getOrderItems()) {
            Stock stock = items.getStock();
            stock.setStock(stock.getStock() + items.getQuantity());
            stockService.save(stock);
        }

        ordService.delete(order);

        return ResponseEntity.ok().body("Order Canceled successfully");
    }

}