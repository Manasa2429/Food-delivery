package com.foodiego.backend.controllers;

import com.foodiego.backend.dto.request.AddToCartRequest;
import com.foodiego.backend.dto.request.SyncCartRequest;
import com.foodiego.backend.dto.request.UpdateCartItemRequest;
import com.foodiego.backend.models.Cart;
import com.foodiego.backend.services.CartService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/cart")
public class CartController {

    @Autowired
    private CartService cartService;

    @GetMapping
    public ResponseEntity<Cart> getCart(Authentication authentication) {
        Cart cart = cartService.getOrCreateCart(authentication.getName());
        return ResponseEntity.ok(cart);
    }

    @PostMapping("/items")
    public ResponseEntity<Cart> addToCart(
            Authentication authentication,
            @Valid @RequestBody AddToCartRequest request) {
        Cart cart = cartService.addToCart(authentication.getName(), request);
        return ResponseEntity.ok(cart);
    }

    @PutMapping("/items/{itemId}")
    public ResponseEntity<Cart> updateItemQuantity(
            Authentication authentication,
            @PathVariable String itemId,
            @Valid @RequestBody UpdateCartItemRequest request) {
        Cart cart = cartService.updateItemQuantity(authentication.getName(), itemId, request);
        return ResponseEntity.ok(cart);
    }

    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<Cart> removeItem(
            Authentication authentication,
            @PathVariable String itemId) {
        Cart cart = cartService.removeItem(authentication.getName(), itemId);
        return ResponseEntity.ok(cart);
    }

    @DeleteMapping
    public ResponseEntity<Cart> clearCart(Authentication authentication) {
        Cart cart = cartService.clearCart(authentication.getName());
        return ResponseEntity.ok(cart);
    }

    @PostMapping("/sync")
    public ResponseEntity<Cart> syncGuestCart(
            Authentication authentication,
            @RequestBody SyncCartRequest request) {
        Cart cart = cartService.syncGuestCart(authentication.getName(), request);
        return ResponseEntity.ok(cart);
    }
}
