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
@Document(collection = "orders")
public class Order {

    @Id
    private String id;

    @Indexed(unique = true)
    private String orderNumber; // e.g. ORD-2026-8942

    // Customer Information
    @Indexed
    private String customerId;
    private String customerName;
    private String customerEmail;
    private String customerPhone;

    // Restaurant Information
    @Indexed
    private String restaurantId;
    private String restaurantName;
    private String restaurantAddress;

    // Ordered Items
    @Builder.Default
    private List<OrderItem> items = new ArrayList<>();

    // Delivery Address
    private Address deliveryAddress;

    // Financial Breakdown
    private PricingSummary pricing;

    // Payment and Order Statuses
    private PaymentMethod paymentMethod;

    @Builder.Default
    private PaymentStatus paymentStatus = PaymentStatus.PENDING;

    @Builder.Default
    private OrderStatus orderStatus = OrderStatus.ORDER_PLACED;

    @Builder.Default
    private String deliveryStatus = "UNASSIGNED"; // UNASSIGNED, ASSIGNMENT_PENDING, PARTNER_ACCEPTED, ARRIVED_AT_RESTAURANT, FOOD_PICKED_UP, OUT_FOR_DELIVERY, DELIVERY_COMPLETED

    // Single-partner dispatch targeting
    private String assignedPartnerId; // ID of candidate partner currently offered the order
    private String assignedPartnerName; // Display name of candidate partner currently offered the order
    private String assignmentEventId; // Unique ID per dispatch/assignment event for notification deduplication
    private Instant assignmentExpiresAt; // Expiry timestamp of current delivery offer

    @Builder.Default
    private List<ReassignmentNotice> reassignmentNotices = new ArrayList<>();

    @Builder.Default
    private List<String> rejectedPartnerIds = new ArrayList<>(); // Candidate partner IDs who declined or timed out

    private Instant restaurantAcceptedAt;
    private Instant partnerAcceptedAt;
    private Instant foodPickedUpAt;

    @Builder.Default
    private List<OrderIssue> issueReports = new ArrayList<>();

    @Builder.Default
    private List<String> alertedEvents = new ArrayList<>();

    public boolean recordIssueOnce(String eventKey, String stage, String type, String reportedBy, String message) {
        if (this.alertedEvents == null) {
            this.alertedEvents = new ArrayList<>();
        }
        if (eventKey != null && this.alertedEvents.contains(eventKey)) {
            return false;
        }
        if (eventKey != null) {
            this.alertedEvents.add(eventKey);
        }
        if (this.issueReports == null) {
            this.issueReports = new ArrayList<>();
        }
        this.issueReports.add(OrderIssue.builder()
                .issueId(java.util.UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .eventKey(eventKey)
                .stage(stage)
                .type(type)
                .reportedBy(reportedBy)
                .message(message)
                .reportedAt(Instant.now())
                .resolved(false)
                .build());
        return true;
    }

    public boolean hasUnresolvedPartnerIssue() {
        if (this.issueReports == null || this.issueReports.isEmpty()) {
            return false;
        }
        return this.issueReports.stream()
                .filter(iss -> !iss.isResolved())
                .anyMatch(iss -> "DELIVERY_PARTNER".equalsIgnoreCase(iss.getReportedBy())
                        || "PICKUP_FAILED".equalsIgnoreCase(iss.getType())
                        || "DELIVERY_FAILED".equalsIgnoreCase(iss.getType())
                        || "COD_FAILED".equalsIgnoreCase(iss.getType())
                        || "DELIVERY_ISSUE".equalsIgnoreCase(iss.getType()));
    }

    public void resolveIssuesByTypes(java.util.Collection<String> types) {
        if (types == null || types.isEmpty()) {
            return;
        }
        if (this.issueReports != null) {
            for (OrderIssue issue : this.issueReports) {
                if (!issue.isResolved() && issue.getType() != null && types.contains(issue.getType())) {
                    issue.setResolved(true);
                    if (this.alertedEvents != null && issue.getEventKey() != null) {
                        this.alertedEvents.remove(issue.getEventKey());
                    }
                }
            }
        }
        if (this.alertedEvents != null) {
            this.alertedEvents.removeIf(key -> key != null && types.stream().anyMatch(t -> key.equals(t) || key.startsWith(t + ":")));
        }
    }

    private String transactionId; // e.g. TXN-2026-981245

    private String specialInstructions; // Cooking / delivery notes

    // Delivery Partner Details (Filled in Step 5 assignment)
    private String deliveryPartnerId;
    private String deliveryPartnerName;
    private String deliveryPartnerPhone;
    private String deliveryPartnerVehicle;
    private Double deliveryPartnerRating;
    private Double deliveryPartnerLatitude;
    private Double deliveryPartnerLongitude;

    // Restaurant Coordinates for live route tracking
    private Double restaurantLatitude;
    private Double restaurantLongitude;

    // Live Delivery ETA
    private Integer estimatedDeliveryTimeMinutes;

    // Delivery Verification OTP & Completion timestamp
    @Builder.Default
    private String deliveryOtp = "4829";

    private Instant deliveredAt;

    private Instant cashCollectedAt; // Recorded when partner collects COD cash

    private boolean isReviewed;

    private String cancellationReason;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderItem {
        private String itemId;
        private String name;
        private Double price;
        private Integer quantity;
        private String specialInstructions;
        private boolean isVeg;
        private Double subtotal;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PricingSummary {
        private Double itemTotal;
        private Double tax; // 5% GST
        private Double deliveryFee;
        private Double discount;
        private String couponCode;
        private Double finalAmount;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderIssue {
        private String issueId;
        private String eventKey;
        private String stage;
        private String type;
        private String reportedBy;
        private String message;
        private Instant reportedAt;
        private boolean resolved;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ReassignmentNotice {
        private String noticeId;
        private String previousPartnerId;
        private String newPartnerId;
        private String message;
        private Instant reassignedAt;
    }
}
