package com.foodiego.backend.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "restaurants")
public class Restaurant {

    @Id
    private String id;

    private String ownerId;

    private String name;

    private String slug;

    private String description;

    @Builder.Default
    private List<String> cuisineTypes = new ArrayList<>();

    @Builder.Default
    private Double rating = 0.0;

    @Builder.Default
    private Integer reviewCount = 0;

    @Builder.Default
    private Integer deliveryTimeMin = 30; // in minutes

    @Builder.Default
    private Double deliveryFee = 35.0; // base delivery fee

    @Builder.Default
    private Double priceForTwo = 400.0;

    @Builder.Default
    private boolean isVegOnly = false;

    @com.fasterxml.jackson.annotation.JsonProperty("isOpen")
    @Builder.Default
    private boolean isOpen = true;

    @com.fasterxml.jackson.annotation.JsonProperty("open")
    public boolean isOpen() {
        return isOpen;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("isOpen")
    public boolean getIsOpen() {
        return isOpen;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("open")
    public void setOpen(boolean open) {
        this.isOpen = open;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("isOpen")
    public void setIsOpen(boolean isOpen) {
        this.isOpen = isOpen;
    }

    @Builder.Default
    private boolean isActive = true;

    private String address;

    private String city;

    @Builder.Default
    private String state = "Karnataka";

    @Builder.Default
    private String country = "India";

    private Double latitude;

    private Double longitude;

    @Builder.Default
    private Double deliveryRadiusKm = 10.0; // max delivery distance in km

    private String bannerImageUrl;

    private String logoUrl;

    @Builder.Default
    private List<String> images = new ArrayList<>();

    @Builder.Default
    private List<RestaurantBranch> branches = new ArrayList<>();

    private SourceMetadata source;

    private String ownerMemberId;

    @Builder.Default
    private ApprovalStatus approvalStatus = ApprovalStatus.UNCLAIMED;

    // Contact & Business Information
    private String phone;
    private String email;
    private String fssaiNumber;
    private String gstNumber;
    private String fssaiDocUrl;
    private String gstDocUrl;
    private String businessDocUrl;
    private String tradeLicenseNumber;
    private String panNumber;
    private String panDocUrl;
    private String adminFeedback;
    private Instant applicationSubmittedAt;
    private Instant applicationReviewedAt;

    @Builder.Default
    private String verificationStatus = "VERIFIED"; // VERIFIED, PENDING_VERIFICATION, REJECTED

    // Operating Hours & Schedule
    @Builder.Default
    private String openingTime = "09:00 AM";

    @Builder.Default
    private String closingTime = "11:00 PM";

    @Builder.Default
    private List<String> operatingDays = new ArrayList<>(List.of("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"));

    @Builder.Default
    private Integer prepTimeMin = 20;

    // Special Offers & Marketing Banner
    private String specialOffers;

    // Onboarding & Admin Verification Metadata
    private String addedRestaurant;
    private String adminVerificationDate;
    @Builder.Default
    private String applicationState = "Admin Verification";

    // Payout and Bank Settlement Information
    private String bankAccountName;
    private String bankAccountNumber;
    private String ifscCode;
    private String upiId;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SourceMetadata {
        private String provider; // "IndiaRestros"
        private String externalId; // e.g. "IRR-BC3SWKXZW2"
        private String sourceUrl;
        private Instant lastSyncedAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RestaurantContact {
        private String phone;
        private String email;
        private String website;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RestaurantBranch {
        private String branchId;
        private String name;
        private String street;
        private String locality;
        private String city;
        private String pincode;
        private Double latitude;
        private Double longitude;
        private String phone;
    }
}
