package com.foodiego.backend.controllers;

import com.foodiego.backend.dto.request.ChangePasswordRequest;
import com.foodiego.backend.dto.request.UpdateProfileRequest;
import com.foodiego.backend.dto.response.UserProfileResponse;
import com.foodiego.backend.models.MenuItem;
import com.foodiego.backend.models.Restaurant;
import com.foodiego.backend.models.User;
import com.foodiego.backend.repository.MenuItemRepository;
import com.foodiego.backend.repository.RestaurantRepository;
import com.foodiego.backend.repository.UserRepository;
import com.foodiego.backend.security.jwt.JwtUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtils jwtUtils;

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(
            Authentication authentication,
            @RequestBody UpdateProfileRequest request) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + authentication.getName()));

        if (request.getName() != null && !request.getName().trim().isEmpty()) {
            user.setName(request.getName().trim());
        }
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone().trim());
        }
        if (request.getProfileImageUrl() != null) {
            user.setProfileImageUrl(request.getProfileImageUrl().trim());
        }

        String refreshedToken = null;
        if (request.getEmail() != null && !request.getEmail().trim().isEmpty()) {
            String newEmail = request.getEmail().trim().toLowerCase();
            if (!newEmail.equalsIgnoreCase(user.getEmail())) {
                if (userRepository.findByEmail(newEmail).isPresent()) {
                    return ResponseEntity.badRequest().body(Map.of("message", "Email address is already in use by another account."));
                }
                user.setEmail(newEmail);
                refreshedToken = jwtUtils.generateTokenFromUser(user);
            }
        }

        userRepository.save(user);

        UserProfileResponse profile = UserProfileResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .role(user.getRole())
                .status(user.getStatus())
                .addresses(user.getAddresses())
                .profileImageUrl(user.getProfileImageUrl())
                .businessName(user.getBusinessName())
                .businessAddress(user.getBusinessAddress())
                .vehicleType(user.getVehicleType())
                .vehicleNumber(user.getVehicleNumber())
                .token(refreshedToken)
                .build();

        return ResponseEntity.ok(profile);
    }

    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(
            Authentication authentication,
            @RequestBody ChangePasswordRequest request) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + authentication.getName()));

        if (request.getCurrentPassword() == null || !passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Incorrect current password."));
        }

        if (request.getNewPassword() == null || request.getNewPassword().length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("message", "New password must be at least 6 characters long."));
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Password changed successfully."));
    }

    @GetMapping("/favorites")
    public ResponseEntity<List<String>> getFavorites(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + authentication.getName()));
        return ResponseEntity.ok(user.getFavoriteRestaurantIds() != null ? user.getFavoriteRestaurantIds() : Collections.emptyList());
    }

    @PostMapping("/favorites/{restaurantId}")
    public ResponseEntity<List<String>> toggleFavorite(
            Authentication authentication,
            @PathVariable String restaurantId) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + authentication.getName()));

        List<String> favs = user.getFavoriteRestaurantIds();
        if (favs == null) {
            favs = new ArrayList<>();
        }

        if (favs.contains(restaurantId)) {
            favs.remove(restaurantId);
        } else {
            favs.add(restaurantId);
        }

        user.setFavoriteRestaurantIds(favs);
        userRepository.save(user);

        return ResponseEntity.ok(favs);
    }

    @GetMapping("/favorite-items")
    public ResponseEntity<List<String>> getFavoriteMenuItems(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + authentication.getName()));
        return ResponseEntity.ok(user.getFavoriteMenuItemIds() != null ? user.getFavoriteMenuItemIds() : Collections.emptyList());
    }

    @PostMapping("/favorite-items/{itemId}")
    public ResponseEntity<List<String>> toggleFavoriteMenuItem(
            Authentication authentication,
            @PathVariable String itemId) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + authentication.getName()));

        List<String> favs = user.getFavoriteMenuItemIds();
        if (favs == null) {
            favs = new ArrayList<>();
        }

        if (favs.contains(itemId)) {
            favs.remove(itemId);
        } else {
            favs.add(itemId);
        }

        user.setFavoriteMenuItemIds(favs);
        userRepository.save(user);

        return ResponseEntity.ok(favs);
    }

    @GetMapping("/wishlist-items")
    public ResponseEntity<List<Map<String, Object>>> getWishlistDetails(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + authentication.getName()));

        List<String> favIds = user.getFavoriteMenuItemIds();
        if (favIds == null || favIds.isEmpty()) {
            return ResponseEntity.ok(Collections.emptyList());
        }

        List<MenuItem> items = menuItemRepository.findAllById(favIds);
        List<Map<String, Object>> result = new ArrayList<>();

        Map<String, Restaurant> restCache = new HashMap<>();

        for (MenuItem item : items) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", item.getId());
            map.put("name", item.getName());
            map.put("description", item.getDescription());
            map.put("price", item.getPrice());
            map.put("category", item.getCategory());
            map.put("imageUrl", item.getImageUrl());
            map.put("isVeg", item.isVeg());
            map.put("rating", item.getRating());
            map.put("restaurantId", item.getRestaurantId());

            if (item.getRestaurantId() != null) {
                Restaurant r = restCache.computeIfAbsent(item.getRestaurantId(),
                        rid -> restaurantRepository.findById(rid).orElse(null));
                if (r != null) {
                    map.put("restaurantName", r.getName());
                    map.put("restaurantAddress", r.getAddress());
                    map.put("deliveryFee", r.getDeliveryFee() != null ? r.getDeliveryFee() : 35.0);
                    map.put("deliveryTimeMin", r.getDeliveryTimeMin() != null ? r.getDeliveryTimeMin() : 30);
                }
            }
            result.add(map);
        }

        return ResponseEntity.ok(result);
    }

    @GetMapping("/rewards")
    public ResponseEntity<Map<String, Object>> getRewards(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + authentication.getName()));

        String referral = user.getReferralCode();
        if (referral == null || referral.isBlank()) {
            referral = "FOODIE-" + (user.getId() != null && user.getId().length() >= 6 ? user.getId().substring(0, 6).toUpperCase() : "BLR2026");
            user.setReferralCode(referral);
            userRepository.save(user);
        }

        Map<String, Object> resp = new HashMap<>();
        resp.put("referralCode", referral);
        resp.put("walletBalance", user.getWalletBalance() != null ? user.getWalletBalance() : 150.0);
        resp.put("rewardPoints", user.getRewardPoints() != null ? user.getRewardPoints() : 250);
        resp.put("referralBonusPerFriend", 100.0);

        return ResponseEntity.ok(resp);
    }
}
