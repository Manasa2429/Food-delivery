package com.foodiego.backend.controllers;

import com.foodiego.backend.dto.request.CancelOrderRequest;
import com.foodiego.backend.dto.request.CreateOrderRequest;
import com.foodiego.backend.models.Order;
import com.foodiego.backend.services.OrderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @PostMapping
    public ResponseEntity<Order> createOrder(
            Authentication authentication,
            @Valid @RequestBody CreateOrderRequest request) {
        Order order = orderService.createOrder(authentication.getName(), request);
        return ResponseEntity.ok(order);
    }

    @GetMapping("/my-orders")
    public ResponseEntity<List<Order>> getMyOrders(Authentication authentication) {
        List<Order> orders = orderService.getMyOrders(authentication.getName());
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/my-notifications")
    public ResponseEntity<List<Map<String, Object>>> getMyNotifications(Authentication authentication) {
        return ResponseEntity.ok(orderService.getCustomerNotifications(authentication.getName()));
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<Order> getOrderById(
            Authentication authentication,
            @PathVariable String orderId) {
        Order order = orderService.getOrderById(authentication.getName(), orderId);
        return ResponseEntity.ok(order);
    }

    @PostMapping("/{orderId}/cancel")
    public ResponseEntity<Order> cancelOrder(
            Authentication authentication,
            @PathVariable String orderId,
            @RequestBody(required = false) CancelOrderRequest request) {
        String reason = (request != null) ? request.getReason() : "Cancelled by user";
        Order cancelled = orderService.cancelOrder(authentication.getName(), orderId, reason);
        return ResponseEntity.ok(cancelled);
    }

    @PostMapping("/{orderId}/advance")
    public ResponseEntity<?> advanceOrderStatus(
            Authentication authentication,
            @PathVariable String orderId) {
        return ResponseEntity.status(403).body(Map.of(
                "message", "Manual stage advancement is disabled. Order status advances strictly through restaurant acceptance and delivery partner actions."
        ));
    }
}
