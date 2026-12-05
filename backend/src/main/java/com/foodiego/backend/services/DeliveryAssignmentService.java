package com.foodiego.backend.services;

import com.foodiego.backend.models.DeliveryPartner;
import com.foodiego.backend.models.Order;
import com.foodiego.backend.models.OrderStatus;
import com.foodiego.backend.repository.DeliveryPartnerRepository;
import com.foodiego.backend.repository.OrderRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;

@Service
public class DeliveryAssignmentService {

    private static final Logger log = LoggerFactory.getLogger(DeliveryAssignmentService.class);
    private static final int ASSIGNMENT_TIMEOUT_SECONDS = 45;
    private static final double MAX_DISPATCH_RADIUS_KM = 15.0;

    @Autowired
    private DeliveryPartnerRepository deliveryPartnerRepository;

    @Autowired
    private OrderRepository orderRepository;

    /**
     * Finds eligible registered delivery partners in MongoDB Atlas and dispatches to the single best candidate.
     */
    public synchronized Order dispatchOrder(Order order) {
        if (order == null) return null;

        // Guard: Assignment runs strictly AFTER restaurant acceptance and NEVER on cancelled orders
        if (order.getOrderStatus() != OrderStatus.RESTAURANT_ACCEPTED) {
            log.warn("Skipping dispatch for order {}: current status is {} (must be RESTAURANT_ACCEPTED).",
                    order.getOrderNumber(), order.getOrderStatus());
            return order;
        }

        // If order already has an active accepted partner, do nothing (prevents duplicate assignment)
        if (order.getDeliveryPartnerId() != null && !order.getDeliveryPartnerId().isBlank()) {
            return order;
        }

        double restLat = order.getRestaurantLatitude() != null ? order.getRestaurantLatitude() : 12.9716;
        double restLng = order.getRestaurantLongitude() != null ? order.getRestaurantLongitude() : 77.5946;

        List<String> rejected = order.getRejectedPartnerIds() != null
                ? order.getRejectedPartnerIds()
                : new ArrayList<>();

        // 1. Fetch all real delivery partners from MongoDB Atlas
        List<DeliveryPartner> allPartners = deliveryPartnerRepository.findAll();

        // 2. Filter eligible candidates:
        //    - Registration approved by admin ("VERIFIED" or "APPROVED")
        //    - Account is active (isActive == true)
        //    - Currently online on duty (isOnline == true)
        //    - Currently available (dutyStatus == "AVAILABLE")
        //    - Has not rejected or timed out on this order
        List<DeliveryPartner> eligibleCandidates = allPartners.stream()
                .filter(p -> "VERIFIED".equalsIgnoreCase(p.getDocumentStatus()) || "APPROVED".equalsIgnoreCase(p.getDocumentStatus()) || Boolean.TRUE.equals(p.getIsActive()))
                .filter(p -> Boolean.TRUE.equals(p.getIsOnline()))
                .filter(p -> !"OFFLINE".equalsIgnoreCase(p.getDutyStatus()) && !"ON_DELIVERY".equalsIgnoreCase(p.getDutyStatus()))
                .filter(p -> "AVAILABLE".equalsIgnoreCase(p.getDutyStatus()) || p.getDutyStatus() == null)
                .filter(p -> !rejected.contains(p.getId()) && !rejected.contains(p.getUserId()))
                .toList();

        if (eligibleCandidates.isEmpty()) {
            log.warn("No eligible online delivery partners found in MongoDB Atlas for order {}", order.getOrderNumber());
            order.setDeliveryStatus("UNASSIGNED");
            order.setAssignedPartnerId(null);
            order.setAssignedPartnerName(null);
            order.setAssignmentEventId(null);
            order.setAssignmentExpiresAt(null);
            boolean hadRejections = order.getRejectedPartnerIds() != null && !order.getRejectedPartnerIds().isEmpty();
            String alertMsg = hadRejections
                    ? "All eligible online delivery partners declined or timed out for order #" + order.getOrderNumber() + ". Please assign a delivery partner manually."
                    : "No eligible online delivery partner available for order #" + order.getOrderNumber() + ". Waiting for an online partner or Admin manual assignment.";
            order.recordIssueOnce(
                    "NO_PARTNER_AVAILABLE",
                    "RESTAURANT_ACCEPTED",
                    "NO_PARTNER_AVAILABLE",
                    "SYSTEM",
                    alertMsg
            );
            order.setUpdatedAt(Instant.now());
            return orderRepository.save(order);
        }

        // 3. Rank eligible candidates by proximity (Haversine distance from restaurant)
        DeliveryPartner bestCandidate = eligibleCandidates.stream()
                .min(Comparator.comparingDouble(p -> calculateDistance(
                        restLat, restLng,
                        p.getCurrentLatitude() != null ? p.getCurrentLatitude() : restLat,
                        p.getCurrentLongitude() != null ? p.getCurrentLongitude() : restLng
                )))
                .orElse(eligibleCandidates.get(0));

        double distanceKm = calculateDistance(
                restLat, restLng,
                bestCandidate.getCurrentLatitude() != null ? bestCandidate.getCurrentLatitude() : restLat,
                bestCandidate.getCurrentLongitude() != null ? bestCandidate.getCurrentLongitude() : restLng
        );

        if (distanceKm > MAX_DISPATCH_RADIUS_KM && eligibleCandidates.size() > 1) {
            log.info("Candidate {} is {} km away, outside preferred radius", bestCandidate.getName(), distanceKm);
        }

        // 4. Offer delivery to the single top-ranked partner with a response timeout
        order.setAssignedPartnerId(bestCandidate.getId());
        order.setAssignedPartnerName(bestCandidate.getName());
        order.setAssignmentEventId(UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        order.setAssignmentExpiresAt(Instant.now().plusSeconds(ASSIGNMENT_TIMEOUT_SECONDS));
        order.setDeliveryStatus("ASSIGNMENT_PENDING");
        order.setUpdatedAt(Instant.now());

        log.info("Dispatched order {} to candidate {} (ID: {}) with {}s timeout",
                order.getOrderNumber(), bestCandidate.getName(), bestCandidate.getId(), ASSIGNMENT_TIMEOUT_SECONDS);

        return orderRepository.save(order);
    }

    /**
     * Cascades assignment to the next eligible delivery partner when rejected or timed out.
     */
    public synchronized Order cascadeToNextPartner(Order order, String rejectedPartnerId, String reason) {
        if (order == null) return null;

        // Guard: Stop cascading if order is cancelled or no longer awaiting pickup acceptance
        if (order.getOrderStatus() != OrderStatus.RESTAURANT_ACCEPTED) {
            return order;
        }
        if (order.getDeliveryPartnerId() != null && !order.getDeliveryPartnerId().isBlank()) {
            return order;
        }

        if (order.getRejectedPartnerIds() == null) {
            order.setRejectedPartnerIds(new ArrayList<>());
        }
        if (rejectedPartnerId != null && !order.getRejectedPartnerIds().contains(rejectedPartnerId)) {
            order.getRejectedPartnerIds().add(rejectedPartnerId);
        }

        order.setAssignedPartnerId(null);
        order.setAssignedPartnerName(null);
        order.setAssignmentEventId(null);
        order.setAssignmentExpiresAt(null);
        order.setDeliveryStatus("ASSIGNMENT_PENDING");
        order.setUpdatedAt(Instant.now());

        log.info("Order {} rejected/timed out by partner {}. Reason: {}. Cascading to next candidate...",
                order.getOrderNumber(), rejectedPartnerId, reason);

        return dispatchOrder(order);
    }

    /**
     * Admin manual assignment / reassignment:
     * Sends a targeted NEW DELIVERY REQUEST offer to the selected eligible partner without auto-accepting.
     * Revokes any previous partner assignment cleanly.
     */
    public synchronized Order assignOfferToPartner(Order order, DeliveryPartner targetPartner) {
        if (order == null || targetPartner == null) {
            throw new IllegalArgumentException("Order and target delivery partner are required.");
        }

        Order latest = order.getId() != null ? orderRepository.findById(order.getId()).orElse(order) : order;

        if (latest.getOrderStatus() == OrderStatus.CANCELLED || latest.getOrderStatus() == OrderStatus.DELIVERED) {
            throw new IllegalStateException("Cannot assign or reassign a delivery partner to a " + latest.getOrderStatus() + " order.");
        }
        if (latest.getOrderStatus() == OrderStatus.ORDER_PLACED) {
            throw new IllegalStateException("Restaurant must accept the order before a delivery partner can be assigned.");
        }
        if (latest.getOrderStatus() != OrderStatus.RESTAURANT_ACCEPTED) {
            throw new IllegalStateException("Order can only be assigned or reassigned before food pickup (current stage: " + latest.getOrderStatus() + ").");
        }

        // Validate target partner eligibility
        boolean isApproved = "VERIFIED".equalsIgnoreCase(targetPartner.getDocumentStatus())
                || "APPROVED".equalsIgnoreCase(targetPartner.getDocumentStatus());
        if (!isApproved || !Boolean.TRUE.equals(targetPartner.getIsActive())) {
            throw new IllegalArgumentException("Selected delivery partner is not verified and active.");
        }
        boolean isOnline = Boolean.TRUE.equals(targetPartner.getIsOnline())
                && !"OFFLINE".equalsIgnoreCase(targetPartner.getDutyStatus());
        if (!isOnline) {
            throw new IllegalArgumentException("Selected delivery partner is currently offline. Requests can only be sent to online delivery partners.");
        }
        if ("ON_DELIVERY".equalsIgnoreCase(targetPartner.getDutyStatus())) {
            throw new IllegalArgumentException("Selected delivery partner is currently on another delivery.");
        }

        // Prevent duplicate assignment to the same partner and lock reassignment once accepted unless partner reported an issue
        String currentAcceptedId = latest.getDeliveryPartnerId();
        String currentOfferedId = latest.getAssignedPartnerId();
        if (currentAcceptedId != null && (currentAcceptedId.equals(targetPartner.getId())
                || (targetPartner.getUserId() != null && currentAcceptedId.equals(targetPartner.getUserId())))) {
            throw new IllegalStateException("This delivery partner is already actively assigned to this order.");
        }
        if (currentAcceptedId != null && !currentAcceptedId.isBlank() && !latest.hasUnresolvedPartnerIssue()) {
            throw new IllegalStateException("Reassignment is disabled once accepted by a delivery partner unless the partner reports an issue.");
        }
        if ("ASSIGNMENT_PENDING".equalsIgnoreCase(latest.getDeliveryStatus())
                && currentOfferedId != null && (currentOfferedId.equals(targetPartner.getId())
                || (targetPartner.getUserId() != null && currentOfferedId.equals(targetPartner.getUserId())))) {
            throw new IllegalStateException("A NEW DELIVERY REQUEST offer is already pending with this delivery partner.");
        }

        // Revoke previous partner if this is a reassignment
        String previousPartnerId = (currentAcceptedId != null && !currentAcceptedId.isBlank())
                ? currentAcceptedId
                : currentOfferedId;

        if (previousPartnerId != null && !previousPartnerId.isBlank()
                && !previousPartnerId.equals(targetPartner.getId())) {
            if (latest.getReassignmentNotices() == null) {
                latest.setReassignmentNotices(new ArrayList<>());
            }
            latest.getReassignmentNotices().add(Order.ReassignmentNotice.builder()
                    .noticeId(UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                    .previousPartnerId(previousPartnerId)
                    .newPartnerId(targetPartner.getId())
                    .message("Your delivery assignment for order #" + latest.getOrderNumber() + " has been reassigned by Admin to another partner.")
                    .reassignedAt(Instant.now())
                    .build());

            // Restore previous partner dutyStatus if they have no other active orders
            if (currentAcceptedId != null && !currentAcceptedId.isBlank()) {
                deliveryPartnerRepository.findById(currentAcceptedId).ifPresent(prev -> {
                    boolean hasOtherActive = orderRepository.findByDeliveryPartnerIdOrderByCreatedAtDesc(prev.getId()).stream()
                            .anyMatch(other -> !other.getId().equals(latest.getId())
                                    && (other.getOrderStatus() == OrderStatus.RESTAURANT_ACCEPTED
                                    || other.getOrderStatus() == OrderStatus.FOOD_READY
                                    || other.getOrderStatus() == OrderStatus.OUT_FOR_DELIVERY));
                    if (!hasOtherActive) {
                        prev.setDutyStatus(Boolean.TRUE.equals(prev.getIsOnline()) ? "AVAILABLE" : "OFFLINE");
                        prev.setUpdatedAt(Instant.now());
                        deliveryPartnerRepository.save(prev);
                    }
                });
            }
        }

        // Allow Admin to explicitly offer even if previously timed out/passed
        if (latest.getRejectedPartnerIds() != null) {
            latest.getRejectedPartnerIds().remove(targetPartner.getId());
            if (targetPartner.getUserId() != null) {
                latest.getRejectedPartnerIds().remove(targetPartner.getUserId());
            }
        }

        // Clear any previous accepted partner info so previous partner cannot continue
        latest.setDeliveryPartnerId(null);
        latest.setDeliveryPartnerName(null);
        latest.setDeliveryPartnerPhone(null);
        latest.setDeliveryPartnerVehicle(null);
        latest.setDeliveryPartnerRating(null);
        latest.setDeliveryPartnerLatitude(null);
        latest.setDeliveryPartnerLongitude(null);
        latest.setPartnerAcceptedAt(null);

        // Clear any resolved/stale exhaustion or prior partner issue alerts upon new assignment/reassignment
        latest.resolveIssuesByTypes(List.of("NO_PARTNER_AVAILABLE", "PICKUP_FAILED", "DELIVERY_FAILED", "COD_FAILED", "DELIVERY_ISSUE"));

        // Create pending offer (partner must explicitly accept under New Delivery Requests)
        latest.setAssignedPartnerId(targetPartner.getId());
        latest.setAssignedPartnerName(targetPartner.getName());
        latest.setAssignmentEventId(UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        latest.setAssignmentExpiresAt(Instant.now().plusSeconds(ASSIGNMENT_TIMEOUT_SECONDS));
        latest.setDeliveryStatus("ASSIGNMENT_PENDING");
        latest.setUpdatedAt(Instant.now());

        Order saved = orderRepository.save(latest);
        log.info("Admin assigned/reassigned order {} as pending NEW DELIVERY REQUEST to partner {} (Event {}). Previous partner: {}",
                saved.getOrderNumber(), targetPartner.getName(), saved.getAssignmentEventId(), previousPartnerId);
        return saved;
    }

    /**
     * Atomically confirms partner assignment when partner clicks Accept.
     */
    public synchronized Order acceptAssignment(Order order, DeliveryPartner partner) {
        if (order == null || partner == null) return null;

        // Re-fetch authoritative state from MongoDB for concurrency safety
        Order latest = order.getId() != null ? orderRepository.findById(order.getId()).orElse(order) : order;

        if (latest.getOrderStatus() != OrderStatus.RESTAURANT_ACCEPTED) {
            throw new IllegalStateException("Cannot accept delivery: order status is " + latest.getOrderStatus());
        }

        if (latest.getDeliveryPartnerId() != null && !latest.getDeliveryPartnerId().isBlank()
                && !latest.getDeliveryPartnerId().equals(partner.getId())
                && !(partner.getUserId() != null && latest.getDeliveryPartnerId().equals(partner.getUserId()))) {
            throw new IllegalStateException("This delivery has already been accepted by another delivery partner.");
        }

        latest.setDeliveryPartnerId(partner.getId());
        latest.setDeliveryPartnerName(partner.getName());
        latest.setDeliveryPartnerPhone(partner.getPhone());

        String vModel = partner.getVehicleModel() != null && !partner.getVehicleModel().isBlank()
                ? partner.getVehicleModel()
                : (partner.getVehicleType() != null ? partner.getVehicleType() : "Two Wheeler");
        String vPlate = partner.getVehicleNumber() != null && !partner.getVehicleNumber().isBlank()
                ? " (" + partner.getVehicleNumber() + ")"
                : "";
        latest.setDeliveryPartnerVehicle(vModel + vPlate);

        latest.setDeliveryPartnerRating(partner.getRating() != null && partner.getRating() > 0 ? partner.getRating() : 5.0);
        latest.setDeliveryPartnerLatitude(partner.getCurrentLatitude());
        latest.setDeliveryPartnerLongitude(partner.getCurrentLongitude());

        // Keep customer-facing orderStatus at RESTAURANT_ACCEPTED until partner confirms food pickup
        latest.setDeliveryStatus("PARTNER_ACCEPTED");
        latest.setPartnerAcceptedAt(Instant.now());
        latest.setAssignedPartnerId(null);
        latest.setAssignedPartnerName(null);
        latest.setAssignmentEventId(null);
        latest.setAssignmentExpiresAt(null);
        latest.resolveIssuesByTypes(List.of("NO_PARTNER_AVAILABLE", "PICKUP_FAILED", "DELIVERY_FAILED", "COD_FAILED", "DELIVERY_ISSUE"));
        latest.setUpdatedAt(Instant.now());

        Order saved = orderRepository.save(latest);

        // Update partner duty status to ON_DELIVERY
        partner.setDutyStatus("ON_DELIVERY");
        partner.setUpdatedAt(Instant.now());
        deliveryPartnerRepository.save(partner);

        log.info("Partner {} successfully accepted order {}. Duty status set to ON_DELIVERY.",
                partner.getName(), latest.getOrderNumber());

        return saved;
    }

    /**
     * Sweeps and expires any timed-out offers, cascading them to the next available candidate.
     */
    @Scheduled(fixedRate = 5000)
    public void sweepTimedOutAssignments() {
        try {
            List<Order> pending = orderRepository.findAll().stream()
                    .filter(o -> "ASSIGNMENT_PENDING".equalsIgnoreCase(o.getDeliveryStatus()))
                    .filter(o -> o.getDeliveryPartnerId() == null || o.getDeliveryPartnerId().isBlank())
                    .filter(o -> o.getAssignmentExpiresAt() != null && Instant.now().isAfter(o.getAssignmentExpiresAt()))
                    .toList();

            for (Order o : pending) {
                String timedOutPartnerId = o.getAssignedPartnerId();
                cascadeToNextPartner(o, timedOutPartnerId, "Assignment offer timed out (no response in 45s)");
            }
        } catch (Exception e) {
            log.error("Error sweeping timed out assignments: {}", e.getMessage());
        }
    }

    /**
     * Haversine formula distance in kilometers.
     */
    public double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return Math.round(6371.0 * c * 100.0) / 100.0;
    }
}
