package com.foodiego.backend.controllers;

import com.foodiego.backend.dto.request.AddressRequest;
import com.foodiego.backend.dto.response.MessageResponse;
import com.foodiego.backend.models.Address;
import com.foodiego.backend.services.AddressService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/addresses")
public class AddressController {

    @Autowired
    private AddressService addressService;

    @GetMapping
    public ResponseEntity<List<Address>> getAddresses(Authentication authentication) {
        return ResponseEntity.ok(addressService.getUserAddresses(authentication.getName()));
    }

    @PostMapping
    public ResponseEntity<Address> addAddress(
            Authentication authentication,
            @Valid @RequestBody AddressRequest request) {
        Address created = addressService.addAddress(authentication.getName(), request);
        return ResponseEntity.ok(created);
    }

    @PutMapping("/{addressId}")
    public ResponseEntity<Address> updateAddress(
            Authentication authentication,
            @PathVariable String addressId,
            @Valid @RequestBody AddressRequest request) {
        Address updated = addressService.updateAddress(authentication.getName(), addressId, request);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{addressId}")
    public ResponseEntity<MessageResponse> deleteAddress(
            Authentication authentication,
            @PathVariable String addressId) {
        addressService.deleteAddress(authentication.getName(), addressId);
        return ResponseEntity.ok(new MessageResponse("Address removed successfully"));
    }

    @PatchMapping("/{addressId}/default")
    public ResponseEntity<Address> setDefaultAddress(
            Authentication authentication,
            @PathVariable String addressId) {
        Address address = addressService.setDefaultAddress(authentication.getName(), addressId);
        return ResponseEntity.ok(address);
    }
}
