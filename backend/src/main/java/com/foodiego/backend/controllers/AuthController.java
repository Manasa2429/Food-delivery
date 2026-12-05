package com.foodiego.backend.controllers;

import com.foodiego.backend.dto.request.LoginRequest;
import com.foodiego.backend.dto.request.RegisterRequest;
import com.foodiego.backend.dto.response.JwtResponse;
import com.foodiego.backend.dto.response.MessageResponse;
import com.foodiego.backend.dto.response.UserProfileResponse;
import com.foodiego.backend.models.User;
import com.foodiego.backend.services.AuthService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody RegisterRequest registerRequest) {
        User savedUser = authService.registerUser(registerRequest);
        return ResponseEntity.ok(new MessageResponse("User registered successfully with ID: " + savedUser.getId()));
    }

    @PostMapping("/login")
    public ResponseEntity<JwtResponse> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        JwtResponse jwtResponse = authService.authenticateUser(loginRequest);
        return ResponseEntity.ok(jwtResponse);
    }

    @GetMapping("/status")
    public ResponseEntity<?> getAccountStatus(@RequestParam String email) {
        return ResponseEntity.ok(authService.getAccountStatus(email));
    }

    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).build();
        }

        UserProfileResponse profile = authService.getCurrentUserProfile(authentication.getName());
        return ResponseEntity.ok(profile);
    }
}
