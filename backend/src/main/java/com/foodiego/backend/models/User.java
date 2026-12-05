package com.foodiego.backend.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "users")
public class User {

    @Id
    private String id;

    private String name;

    @Indexed(unique = true)
    private String email;

    private String password;

    private String phone;

    private Role role;

    @Builder.Default
    private AccountStatus status = AccountStatus.ACTIVE;

    @Builder.Default
    private List<Address> addresses = new ArrayList<>();

    @Builder.Default
    private List<String> favoriteRestaurantIds = new ArrayList<>();

    @Builder.Default
    private List<String> favoriteMenuItemIds = new ArrayList<>();

    private String referralCode;

    @Builder.Default
    private Double walletBalance = 150.0;

    @Builder.Default
    private Integer rewardPoints = 250;

    private String profileImageUrl;

    // Restaurant/Partner specific metadata (for registration & onboarding)
    private String businessName;
    private String businessAddress;
    private String vehicleType; // BIKE, SCOOTER, CAR
    private String vehicleNumber;
    private String licenseNumber;

    // Two-step onboarding and admin review metadata
    @Builder.Default
    private String applicationStatus = "DRAFT"; // DRAFT, PENDING, CHANGES_REQUIRED, RESUBMITTED, APPROVED, REJECTED
    private Instant applicationSubmittedAt;
    private Instant applicationReviewedAt;
    private String adminFeedback;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}
