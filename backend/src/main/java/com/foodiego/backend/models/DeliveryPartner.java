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

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "delivery_partners")
public class DeliveryPartner {

    @Id
    private String id;

    @Indexed(unique = true)
    private String userId;

    private String name;

    @Indexed(unique = true)
    private String email;

    private String phone;

    private String profileImageUrl;

    // Vehicle Details
    @Builder.Default
    private String vehicleType = "Two Wheeler"; // Bike, Scooter, EV Scooter, Bicycle

    private String vehicleModel;

    private String vehicleNumber;

    private String fuelType;

    // Identity & Licensing Documents
    private String drivingLicenseNumber;

    private String drivingLicenseDocUrl;

    private String identityDocType;

    private String identityDocNumber;

    private String identityDocUrl;

    private String vehicleRcDocUrl;

    private String vehicleInsuranceDocUrl;

    private String emergencyContact;

    private String address;

    private String adminFeedback;

    private Instant applicationSubmittedAt;

    private Instant applicationReviewedAt;

    @Builder.Default
    private String documentStatus = "DRAFT"; // DRAFT, PENDING_VERIFICATION, CHANGES_REQUIRED, RESUBMITTED, VERIFIED, REJECTED

    // Availability & Duty Management
    @Builder.Default
    private Boolean isOnline = false;

    @Builder.Default
    private Boolean isActive = false; // Account activation status

    @Builder.Default
    private String dutyStatus = "OFFLINE"; // AVAILABLE, ON_DELIVERY, OFFLINE

    @Builder.Default
    private Double currentLatitude = 12.9716;

    @Builder.Default
    private Double currentLongitude = 77.5946;

    private Instant lastLocationUpdate;

    private Instant shiftStartTime; // Timestamp when partner went online today

    // Performance & Ratings (Defaults to true 0.0 / 0 for fresh partners)
    @Builder.Default
    private Double rating = 0.0;

    @Builder.Default
    private Integer totalRatingsCount = 0;

    @Builder.Default
    private Integer completedDeliveriesCount = 0;

    @Builder.Default
    private Integer cancelledDeliveriesCount = 0;

    // Bank & Payout Information
    private String bankAccountNumber;

    private String ifscCode;

    private String upiId;

    @Builder.Default
    private Double totalEarnings = 0.0;

    @Builder.Default
    private Double todayEarnings = 0.0;

    @Builder.Default
    private Double pendingPayout = 0.0;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}
