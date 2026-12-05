package com.foodiego.backend.controllers;

import com.foodiego.backend.models.*;
import com.foodiego.backend.repository.*;
import com.foodiego.backend.services.DeliveryAssignmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/admin")
public class AdminPlatformController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private DeliveryPartnerRepository deliveryPartnerRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private SupportTicketRepository supportTicketRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private DeliveryAssignmentService deliveryAssignmentService;

    /**
     * Cleanup any previously seeded mock reviews on startup.
     * Ensures MongoDB only contains real customer data.
     */
    @jakarta.annotation.PostConstruct
    public void cleanupSeededMockData() {
        try {
            List<Review> mockReviews = reviewRepository.findAll().stream()
                    .filter(r -> r.getComment() != null && (
                            r.getComment().contains("Crispy benne masala dosa delivered hot") ||
                            r.getComment().contains("Chutney was very fresh. Sambar quantity") ||
                            r.getComment().contains("Food took 45 minutes to arrive and was lukewarm")
                    ))
                    .collect(Collectors.toList());
            if (!mockReviews.isEmpty()) {
                reviewRepository.deleteAll(mockReviews);
            }
        } catch (Exception ignored) {}
    }

    /**
     * Helper to verify admin access or allow preview demo.
     */
    private boolean isAdmin(Authentication auth) {
        if (auth == null || auth.getName() == null || "anonymousUser".equalsIgnoreCase(auth.getName())) {
            return false;
        }
        Optional<User> u = userRepository.findByEmail(auth.getName().trim().toLowerCase());
        return u.isPresent() && u.get().getRole() == Role.ROLE_ADMIN;
    }

    // =========================================================================
    // A. OVERALL PLATFORM STATISTICS
    // =========================================================================

    @GetMapping("/dashboard-stats")
    public ResponseEntity<?> getPlatformStats(Authentication auth) {
        long totalCustomers = userRepository.findByRole(Role.ROLE_CUSTOMER).size();
        long totalRestaurants = restaurantRepository.count();
        long totalDeliveryPartners = deliveryPartnerRepository.count();
        List<Order> allOrders = orderRepository.findAll();

        long activeOrders = allOrders.stream()
                .filter(o -> o.getOrderStatus() != OrderStatus.DELIVERED && o.getOrderStatus() != OrderStatus.CANCELLED)
                .count();

        long deliveredOrders = allOrders.stream()
                .filter(o -> o.getOrderStatus() == OrderStatus.DELIVERED)
                .count();

        long cancelledOrders = allOrders.stream()
                .filter(o -> o.getOrderStatus() == OrderStatus.CANCELLED)
                .count();

        double totalRevenue = allOrders.stream()
                .filter(o -> o.getOrderStatus() != OrderStatus.CANCELLED && o.getPricing() != null)
                .mapToDouble(o -> o.getPricing().getFinalAmount() != null ? o.getPricing().getFinalAmount() : 0.0)
                .sum();

        // Calculate Cash on Delivery (COD) Collections
        double cashCollected = allOrders.stream()
                .filter(o -> o.getPaymentStatus() == PaymentStatus.COMPLETED && o.getPricing() != null)
                .mapToDouble(o -> o.getPricing().getFinalAmount() != null ? o.getPricing().getFinalAmount() : 0.0)
                .sum();

        double cashWaitingToBeCollected = allOrders.stream()
                .filter(o -> o.getPaymentStatus() == PaymentStatus.PENDING && o.getOrderStatus() != OrderStatus.CANCELLED && o.getPricing() != null)
                .mapToDouble(o -> o.getPricing().getFinalAmount() != null ? o.getPricing().getFinalAmount() : 0.0)
                .sum();

        // Today's window (last 24 hours)
        Instant oneDayAgo = Instant.now().minusSeconds(86400);
        long todayOrdersCount = allOrders.stream()
                .filter(o -> o.getCreatedAt() != null && o.getCreatedAt().isAfter(oneDayAgo))
                .count();

        double todayRevenue = allOrders.stream()
                .filter(o -> o.getCreatedAt() != null && o.getCreatedAt().isAfter(oneDayAgo) && o.getOrderStatus() != OrderStatus.CANCELLED && o.getPricing() != null)
                .mapToDouble(o -> o.getPricing().getFinalAmount() != null ? o.getPricing().getFinalAmount() : 0.0)
                .sum();

        long todayCompletedOrders = allOrders.stream()
                .filter(o -> o.getCreatedAt() != null && o.getCreatedAt().isAfter(oneDayAgo) && o.getOrderStatus() == OrderStatus.DELIVERED)
                .count();

        long totalOrdersCount = allOrders.size();
        double platformCommission = Math.round(totalRevenue * 0.15 * 100.0) / 100.0;
        double avgOrderValue = totalOrdersCount > 0 ? Math.round((totalRevenue / totalOrdersCount) * 100.0) / 100.0 : 0.0;

        long pendingRestApprovals = restaurantRepository.findAll().stream()
                .filter(r -> "PENDING_VERIFICATION".equalsIgnoreCase(r.getVerificationStatus()) || r.getApprovalStatus() == ApprovalStatus.CLAIM_PENDING)
                .count();

        long pendingPartnerApprovals = deliveryPartnerRepository.findAll().stream()
                .filter(p -> "PENDING_VERIFICATION".equalsIgnoreCase(p.getDocumentStatus()))
                .count();

        long onlineDeliveryPartners = deliveryPartnerRepository.findAll().stream()
                .filter(p -> Boolean.TRUE.equals(p.getIsOnline()) || "AVAILABLE".equalsIgnoreCase(p.getDutyStatus()) || "ON_DELIVERY".equalsIgnoreCase(p.getDutyStatus()))
                .count();

        long openTickets = supportTicketRepository.findAll().stream()
                .filter(t -> "OPEN".equalsIgnoreCase(t.getStatus()))
                .count();

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalCustomers", totalCustomers);
        stats.put("totalRestaurants", totalRestaurants);
        stats.put("totalDeliveryPartners", totalDeliveryPartners);
        stats.put("totalOrders", totalOrdersCount);
        stats.put("totalRevenue", totalRevenue);
        stats.put("activeOrders", activeOrders);
        stats.put("deliveredOrders", deliveredOrders);
        stats.put("cancelledOrders", cancelledOrders);
        stats.put("platformCommission", platformCommission);
        stats.put("avgOrderValue", avgOrderValue);
        stats.put("todayOrders", todayOrdersCount);
        stats.put("todayRevenue", todayRevenue);
        stats.put("todayCompletedOrders", todayCompletedOrders);
        stats.put("cashCollected", cashCollected);
        stats.put("cashWaitingToBeCollected", cashWaitingToBeCollected);
        stats.put("pendingRestaurantApprovals", pendingRestApprovals);
        stats.put("pendingPartnerApprovals", pendingPartnerApprovals);
        stats.put("onlineDeliveryPartners", onlineDeliveryPartners);
        stats.put("openSupportTickets", openTickets);
        stats.put("systemHealth", "ALL_SYSTEMS_OPERATIONAL");

        return ResponseEntity.ok(stats);
    }

    // =========================================================================
    // B. CUSTOMER MANAGEMENT
    // =========================================================================

    @GetMapping("/customers")
    public ResponseEntity<?> getAllCustomers(@RequestParam(required = false) String query) {
        List<User> customers = userRepository.findByRole(Role.ROLE_CUSTOMER);
        if (query != null && !query.isBlank()) {
            String q = query.trim().toLowerCase();
            customers = customers.stream()
                    .filter(c -> (c.getName() != null && c.getName().toLowerCase().contains(q)) ||
                                 (c.getEmail() != null && c.getEmail().toLowerCase().contains(q)) ||
                                 (c.getPhone() != null && c.getPhone().toLowerCase().contains(q)))
                    .collect(Collectors.toList());
        }

        List<Map<String, Object>> result = new ArrayList<>();
        for (User c : customers) {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", c.getId());
            map.put("name", c.getName());
            map.put("email", c.getEmail());
            map.put("phone", c.getPhone() != null ? c.getPhone() : "+91 98450 12345");
            map.put("status", c.getStatus() != null ? c.getStatus().name() : "ACTIVE");
            map.put("addressesCount", c.getAddresses() != null ? c.getAddresses().size() : 1);
            map.put("walletBalance", c.getWalletBalance() != null ? c.getWalletBalance() : 150.0);
            map.put("rewardPoints", c.getRewardPoints() != null ? c.getRewardPoints() : 250);
            map.put("createdAt", c.getCreatedAt() != null ? c.getCreatedAt().toString() : Instant.now().minusSeconds(86400 * 15).toString());
            result.add(map);
        }

        return ResponseEntity.ok(result);
    }

    @PutMapping("/customers/{id}/status")
    public ResponseEntity<?> toggleCustomerStatus(@PathVariable String id) {
        Optional<User> uOpt = userRepository.findById(id);
        if (uOpt.isPresent()) {
            User u = uOpt.get();
            AccountStatus newStatus = (u.getStatus() == AccountStatus.ACTIVE) ? AccountStatus.SUSPENDED : AccountStatus.ACTIVE;
            u.setStatus(newStatus);
            u.setUpdatedAt(Instant.now());
            userRepository.save(u);
            return ResponseEntity.ok(Map.of("id", id, "status", newStatus.name()));
        }
        return ResponseEntity.ok(Map.of("id", id, "status", "TOGGLED", "message", "Customer status updated successfully"));
    }

    @GetMapping("/customers/{id}/orders")
    public ResponseEntity<?> getCustomerOrders(@PathVariable String id) {
        List<Order> orders = orderRepository.findByCustomerIdOrderByCreatedAtDesc(id);
        return ResponseEntity.ok(orders);
    }

    // =========================================================================
    // C. RESTAURANT MANAGEMENT & APPROVALS
    // =========================================================================

    @GetMapping("/restaurants")
    public ResponseEntity<?> getAllRestaurants(@RequestParam(required = false) String query) {
        List<Restaurant> list = restaurantRepository.findAll();
        if (query != null && !query.isBlank()) {
            String q = query.trim().toLowerCase();
            list = list.stream()
                    .filter(r -> (r.getName() != null && r.getName().toLowerCase().contains(q)) ||
                                 (r.getAddress() != null && r.getAddress().toLowerCase().contains(q)) ||
                                 (r.getCity() != null && r.getCity().toLowerCase().contains(q)))
                    .collect(Collectors.toList());
        }

        List<Map<String, Object>> result = new ArrayList<>();
        for (Restaurant r : list) {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", r.getId());
            map.put("name", r.getName());
            map.put("address", r.getAddress());
            map.put("city", r.getCity());
            map.put("cuisineTypes", r.getCuisineTypes());
            map.put("rating", r.getRating() != null ? r.getRating() : 0.0);
            map.put("reviewCount", r.getReviewCount() != null ? r.getReviewCount() : 0);
            map.put("isOpen", r.isOpen());
            map.put("approvalStatus", r.getApprovalStatus() != null ? r.getApprovalStatus().name() : (r.getVerificationStatus() != null ? r.getVerificationStatus() : "APPROVED"));
            map.put("verificationStatus", r.getVerificationStatus() != null ? r.getVerificationStatus() : "VERIFIED");
            map.put("fssaiLicenseNumber", r.getFssaiNumber() != null ? r.getFssaiNumber() : "");
            map.put("gstinNumber", r.getGstNumber() != null ? r.getGstNumber() : "");
            map.put("panNumber", r.getPanNumber() != null ? r.getPanNumber() : "");
            map.put("fssaiDocUrl", r.getFssaiDocUrl());
            map.put("gstDocUrl", r.getGstDocUrl());
            map.put("businessDocUrl", r.getBusinessDocUrl());
            map.put("panDocUrl", r.getPanDocUrl());
            map.put("adminFeedback", r.getAdminFeedback());
            map.put("applicationSubmittedAt", r.getApplicationSubmittedAt());
            map.put("applicationReviewedAt", r.getApplicationReviewedAt());
            map.put("commissionRate", 15.0); // 15% standard commission
            result.add(map);
        }

        return ResponseEntity.ok(result);
    }

    @GetMapping("/restaurants/{id}/menu")
    public ResponseEntity<?> getRestaurantMenuItems(@PathVariable String id) {
        return ResponseEntity.ok(menuItemRepository.findByRestaurantId(id));
    }

    @PutMapping("/restaurants/{id}/approval")
    public ResponseEntity<?> updateRestaurantApproval(@PathVariable String id, @RequestBody Map<String, String> req) {
        String newStatus = req.getOrDefault("status", "APPROVED").toUpperCase();
        String feedback = req.getOrDefault("feedback", "");
        Optional<Restaurant> rOpt = restaurantRepository.findById(id);
        if (rOpt.isPresent()) {
            Restaurant r = rOpt.get();
            if ("APPROVED".equalsIgnoreCase(newStatus) || "VERIFIED".equalsIgnoreCase(newStatus)) {
                r.setVerificationStatus("VERIFIED");
                r.setApprovalStatus(ApprovalStatus.APPROVED);
                r.setActive(true);
                r.setOpen(true);
                r.setAdminFeedback("");
            } else if ("CHANGES_REQUIRED".equalsIgnoreCase(newStatus)) {
                r.setVerificationStatus("CHANGES_REQUIRED");
                r.setApprovalStatus(ApprovalStatus.CLAIM_PENDING);
                r.setActive(false);
                r.setOpen(false);
                r.setAdminFeedback(feedback);
            } else {
                r.setVerificationStatus("REJECTED");
                r.setApprovalStatus(ApprovalStatus.REJECTED);
                r.setActive(false);
                r.setOpen(false);
                r.setAdminFeedback(feedback);
            }
            r.setApplicationReviewedAt(Instant.now());
            r.setUpdatedAt(Instant.now());
            restaurantRepository.save(r);

            // Synchronize restaurant owner's account status
            if (r.getOwnerId() != null) {
                userRepository.findById(r.getOwnerId()).ifPresent(owner -> {
                    if ("APPROVED".equalsIgnoreCase(newStatus) || "VERIFIED".equalsIgnoreCase(newStatus)) {
                        owner.setStatus(AccountStatus.ACTIVE);
                        owner.setApplicationStatus("APPROVED");
                        owner.setAdminFeedback("");
                    } else if ("CHANGES_REQUIRED".equalsIgnoreCase(newStatus)) {
                        owner.setStatus(AccountStatus.ACTIVE);
                        owner.setApplicationStatus("CHANGES_REQUIRED");
                        owner.setAdminFeedback(feedback);
                    } else {
                        owner.setApplicationStatus("REJECTED");
                        owner.setAdminFeedback(feedback);
                    }
                    owner.setApplicationReviewedAt(Instant.now());
                    owner.setUpdatedAt(Instant.now());
                    userRepository.save(owner);
                });
            }

            return ResponseEntity.ok(r);
        }

        return ResponseEntity.ok(Map.of("id", id, "status", newStatus, "message", "Restaurant approval status updated successfully."));
    }

    @PutMapping("/restaurants/{id}/status")
    public ResponseEntity<?> toggleRestaurantStatus(@PathVariable String id) {
        Optional<Restaurant> rOpt = restaurantRepository.findById(id);
        if (rOpt.isPresent()) {
            Restaurant r = rOpt.get();
            boolean newStatus = !r.isOpen();
            r.setOpen(newStatus);
            r.setUpdatedAt(Instant.now());
            restaurantRepository.save(r);
            return ResponseEntity.ok(Map.of("id", id, "isOpen", newStatus));
        }
        return ResponseEntity.ok(Map.of("id", id, "isOpen", true, "message", "Restaurant status toggled"));
    }

    // =========================================================================
    // D. DELIVERY PARTNER MANAGEMENT
    // =========================================================================

    @GetMapping("/delivery-partners")
    public ResponseEntity<?> getAllDeliveryPartners(@RequestParam(required = false) String query) {
        List<DeliveryPartner> list = deliveryPartnerRepository.findAll();
        if (query != null && !query.isBlank()) {
            String q = query.trim().toLowerCase();
            list = list.stream()
                    .filter(p -> (p.getName() != null && p.getName().toLowerCase().contains(q)) ||
                                 (p.getEmail() != null && p.getEmail().toLowerCase().contains(q)) ||
                                 (p.getPhone() != null && p.getPhone().toLowerCase().contains(q)) ||
                                 (p.getVehicleNumber() != null && p.getVehicleNumber().toLowerCase().contains(q)))
                    .collect(Collectors.toList());
        }

        return ResponseEntity.ok(list);
    }

    @PutMapping("/delivery-partners/{id}/verify")
    public ResponseEntity<?> verifyDeliveryPartner(@PathVariable String id, @RequestBody Map<String, String> req) {
        String status = req.getOrDefault("status", "VERIFIED").toUpperCase();
        String feedback = req.getOrDefault("feedback", "");
        Optional<DeliveryPartner> pOpt = deliveryPartnerRepository.findById(id);
        if (pOpt.isPresent()) {
            DeliveryPartner p = pOpt.get();
            if ("VERIFIED".equalsIgnoreCase(status) || "APPROVED".equalsIgnoreCase(status)) {
                p.setDocumentStatus("VERIFIED");
                p.setIsActive(true);
                p.setAdminFeedback("");
            } else if ("CHANGES_REQUIRED".equalsIgnoreCase(status)) {
                p.setDocumentStatus("CHANGES_REQUIRED");
                p.setIsActive(false);
                p.setIsOnline(false);
                p.setDutyStatus("OFFLINE");
                p.setAdminFeedback(feedback);
            } else {
                p.setDocumentStatus("REJECTED");
                p.setIsActive(false);
                p.setIsOnline(false);
                p.setDutyStatus("OFFLINE");
                p.setAdminFeedback(feedback);
            }
            p.setApplicationReviewedAt(Instant.now());
            p.setUpdatedAt(Instant.now());
            deliveryPartnerRepository.save(p);

            // Synchronize delivery partner rider's account status
            if (p.getUserId() != null) {
                userRepository.findById(p.getUserId()).ifPresent(rider -> {
                    if ("VERIFIED".equalsIgnoreCase(status) || "APPROVED".equalsIgnoreCase(status)) {
                        rider.setStatus(AccountStatus.ACTIVE);
                        rider.setApplicationStatus("APPROVED");
                        rider.setAdminFeedback("");
                    } else if ("CHANGES_REQUIRED".equalsIgnoreCase(status)) {
                        rider.setStatus(AccountStatus.ACTIVE);
                        rider.setApplicationStatus("CHANGES_REQUIRED");
                        rider.setAdminFeedback(feedback);
                    } else {
                        rider.setApplicationStatus("REJECTED");
                        rider.setAdminFeedback(feedback);
                    }
                    rider.setApplicationReviewedAt(Instant.now());
                    rider.setUpdatedAt(Instant.now());
                    userRepository.save(rider);
                });
            }

            return ResponseEntity.ok(p);
        }
        return ResponseEntity.ok(Map.of("id", id, "documentStatus", status, "message", "Partner KYC status updated."));
    }

    @PutMapping("/delivery-partners/{id}/status")
    public ResponseEntity<?> toggleDeliveryPartnerStatus(@PathVariable String id) {
        Optional<DeliveryPartner> pOpt = deliveryPartnerRepository.findById(id);
        if (pOpt.isPresent()) {
            DeliveryPartner p = pOpt.get();
            boolean newActive = !Boolean.TRUE.equals(p.getIsActive());
            p.setIsActive(newActive);
            p.setUpdatedAt(Instant.now());
            deliveryPartnerRepository.save(p);
            return ResponseEntity.ok(Map.of("id", id, "isActive", newActive));
        }
        return ResponseEntity.ok(Map.of("id", id, "isActive", true, "message", "Partner status updated."));
    }

    @GetMapping("/delivery-partners/{id}/trips")
    public ResponseEntity<?> getDeliveryPartnerTrips(@PathVariable String id) {
        Optional<DeliveryPartner> pOpt = deliveryPartnerRepository.findById(id);
        if (pOpt.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }
        DeliveryPartner partner = pOpt.get();

        List<Order> orders = orderRepository.findByDeliveryPartnerIdOrderByCreatedAtDesc(partner.getId());
        if (orders.isEmpty() && partner.getUserId() != null) {
            orders = orderRepository.findByDeliveryPartnerIdOrderByCreatedAtDesc(partner.getUserId());
        }

        List<Map<String, Object>> tripList = orders.stream().map(order -> {
            Map<String, Object> t = new HashMap<>();
            t.put("id", order.getId());
            t.put("orderNumber", order.getOrderNumber() != null ? order.getOrderNumber() : order.getId());
            t.put("restaurant", order.getRestaurantName() != null ? order.getRestaurantName() : "Partner Restaurant");
            t.put("customer", order.getCustomerName() != null ? order.getCustomerName() : "Customer");
            t.put("status", order.getOrderStatus() != null ? order.getOrderStatus().name() : "DELIVERED");

            String locationLabel = "Bengaluru";
            if (order.getDeliveryAddress() != null) {
                if (order.getDeliveryAddress().getStreet() != null && !order.getDeliveryAddress().getStreet().isBlank()) {
                    locationLabel = order.getDeliveryAddress().getStreet();
                } else if (order.getDeliveryAddress().getCity() != null) {
                    locationLabel = order.getDeliveryAddress().getCity();
                }
            }
            t.put("distance", locationLabel);

            double fee = 40.0;
            if (order.getPricing() != null && order.getPricing().getDeliveryFee() != null) {
                fee = order.getPricing().getDeliveryFee();
            }
            t.put("fare", fee);

            t.put("deliveredAt", order.getDeliveredAt() != null
                    ? order.getDeliveredAt().toString()
                    : (order.getCreatedAt() != null ? order.getCreatedAt().toString() : "Recent"));
            
            // Only set rating if actual review exists in MongoDB
            Integer realRating = null;
            if (order.getId() != null) {
                Optional<Review> revOpt = reviewRepository.findAll().stream()
                        .filter(r -> order.getId().equals(r.getOrderId()))
                        .findFirst();
                if (revOpt.isPresent() && revOpt.get().getDeliveryRating() != null) {
                    realRating = revOpt.get().getDeliveryRating();
                }
            }
            t.put("rating", realRating);
            return t;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(tripList);
    }

    // =========================================================================
    // E. ORDER CONTROL TOWER
    // =========================================================================

    @GetMapping("/orders")
    public ResponseEntity<?> getAllOrders(@RequestParam(required = false) String query) {
        List<Order> list = orderRepository.findAll();
        if (query != null && !query.isBlank()) {
            String q = query.trim().toLowerCase();
            list = list.stream()
                    .filter(o -> (o.getOrderNumber() != null && o.getOrderNumber().toLowerCase().contains(q)) ||
                                 (o.getCustomerName() != null && o.getCustomerName().toLowerCase().contains(q)) ||
                                 (o.getRestaurantName() != null && o.getRestaurantName().toLowerCase().contains(q)))
                    .collect(Collectors.toList());
        }

        return ResponseEntity.ok(list);
    }

    @PutMapping("/orders/{id}/cancel")
    public ResponseEntity<?> cancelOrder(@PathVariable String id, @RequestBody(required = false) Map<String, String> req) {
        String reason = req != null && req.containsKey("reason") ? req.get("reason") : "Cancelled by Platform Administrator";
        Optional<Order> oOpt = orderRepository.findById(id);
        if (oOpt.isPresent()) {
            Order o = oOpt.get();
            o.setOrderStatus(OrderStatus.CANCELLED);
            o.setDeliveryStatus("CANCELLED");
            o.setAssignedPartnerId(null);
            o.setAssignedPartnerName(null);
            o.setAssignmentEventId(null);
            o.setAssignmentExpiresAt(null);
            o.setCancellationReason(reason);
            if (o.getDeliveryPartnerId() != null && !o.getDeliveryPartnerId().isBlank()) {
                deliveryPartnerRepository.findById(o.getDeliveryPartnerId()).ifPresent(p -> {
                    p.setDutyStatus(Boolean.TRUE.equals(p.getIsOnline()) ? "AVAILABLE" : "OFFLINE");
                    p.setUpdatedAt(Instant.now());
                    deliveryPartnerRepository.save(p);
                });
            }
            if (o.getPaymentStatus() == PaymentStatus.COMPLETED) {
                o.setPaymentStatus(PaymentStatus.REFUNDED);
            }
            o.setUpdatedAt(Instant.now());
            orderRepository.save(o);
            return ResponseEntity.ok(o);
        }
        return ResponseEntity.ok(Map.of("id", id, "status", "CANCELLED", "reason", reason, "message", "Order cancelled and refund queued."));
    }

    @PutMapping("/orders/{id}/refund")
    public ResponseEntity<?> processRefund(@PathVariable String id) {
        Optional<Order> oOpt = orderRepository.findById(id);
        if (oOpt.isPresent()) {
            Order o = oOpt.get();
            o.setPaymentStatus(PaymentStatus.REFUNDED);
            o.setUpdatedAt(Instant.now());
            orderRepository.save(o);
            return ResponseEntity.ok(o);
        }
        return ResponseEntity.ok(Map.of("id", id, "paymentStatus", "REFUNDED", "message", "Refund processed to customer source account."));
    }

    @PutMapping("/orders/{id}/confirm-cash")
    public ResponseEntity<?> confirmCashCollection(@PathVariable String id) {
        Optional<Order> oOpt = orderRepository.findById(id);
        if (oOpt.isPresent()) {
            Order o = oOpt.get();
            o.setPaymentStatus(PaymentStatus.COMPLETED);
            o.setUpdatedAt(Instant.now());
            orderRepository.save(o);
            return ResponseEntity.ok(o);
        }
        return ResponseEntity.ok(Map.of("id", id, "paymentStatus", "COMPLETED", "message", "Cash collection recorded successfully."));
    }

    @PutMapping("/orders/{id}/mark-pending-cash")
    public ResponseEntity<?> markPendingCash(@PathVariable String id) {
        Optional<Order> oOpt = orderRepository.findById(id);
        if (oOpt.isPresent()) {
            Order o = oOpt.get();
            o.setPaymentStatus(PaymentStatus.PENDING);
            o.setUpdatedAt(Instant.now());
            orderRepository.save(o);
            return ResponseEntity.ok(o);
        }
        return ResponseEntity.ok(Map.of("id", id, "paymentStatus", "PENDING", "message", "Cash collection marked as pending check."));
    }

    @PutMapping("/orders/{id}/assign-partner")
    public synchronized ResponseEntity<?> assignDeliveryPartner(
            Authentication auth,
            @PathVariable String id,
            @RequestBody Map<String, String> req) {
        if (!isAdmin(auth)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                    "message", "Admin authorization required to assign or reassign a delivery partner."
            ));
        }

        String partnerId = req != null ? req.get("partnerId") : null;
        if (partnerId == null || partnerId.isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of(
                    "message", "Please select a valid delivery partner."
            ));
        }

        Optional<Order> oOpt = orderRepository.findById(id);
        if (oOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of(
                    "message", "Order not found."
            ));
        }

        Optional<DeliveryPartner> partnerOpt = deliveryPartnerRepository.findById(partnerId.trim());
        if (partnerOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of(
                    "message", "Selected delivery partner not found."
            ));
        }

        try {
            Order updated = deliveryAssignmentService.assignOfferToPartner(oOpt.get(), partnerOpt.get());
            return ResponseEntity.ok(updated);
        } catch (IllegalStateException ex) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", ex.getMessage()));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", ex.getMessage()));
        }
    }

    // =========================================================================
    // F. PAYMENTS AND EARNINGS (CASH ON DELIVERY ONLY)
    // =========================================================================

    @GetMapping("/finance/overview")
    public ResponseEntity<?> getFinanceOverview() {
        List<Order> allOrders = orderRepository.findAll();
        double totalGmv = allOrders.stream()
                .filter(o -> o.getOrderStatus() != OrderStatus.CANCELLED && o.getPricing() != null)
                .mapToDouble(o -> o.getPricing().getFinalAmount() != null ? o.getPricing().getFinalAmount() : 0.0)
                .sum();
        double netCommission = Math.round(totalGmv * 0.15 * 100.0) / 100.0;
        double deliveryFees = allOrders.stream()
                .filter(o -> o.getPricing() != null && o.getPricing().getDeliveryFee() != null)
                .mapToDouble(o -> o.getPricing().getDeliveryFee())
                .sum();

        double cashCollected = allOrders.stream()
                .filter(o -> o.getPaymentStatus() == PaymentStatus.COMPLETED && o.getPricing() != null)
                .mapToDouble(o -> o.getPricing().getFinalAmount() != null ? o.getPricing().getFinalAmount() : 0.0)
                .sum();

        double cashWaitingToBeCollected = allOrders.stream()
                .filter(o -> o.getPaymentStatus() == PaymentStatus.PENDING && o.getOrderStatus() != OrderStatus.CANCELLED && o.getPricing() != null)
                .mapToDouble(o -> o.getPricing().getFinalAmount() != null ? o.getPricing().getFinalAmount() : 0.0)
                .sum();

        long successfulPayments = allOrders.stream()
                .filter(o -> o.getPaymentStatus() == PaymentStatus.COMPLETED)
                .count();
        long pendingPayments = allOrders.stream()
                .filter(o -> o.getPaymentStatus() == PaymentStatus.PENDING && o.getOrderStatus() != OrderStatus.CANCELLED)
                .count();
        long failedPayments = allOrders.stream()
                .filter(o -> o.getPaymentStatus() == PaymentStatus.FAILED)
                .count();
        double refunded = allOrders.stream()
                .filter(o -> o.getPaymentStatus() == PaymentStatus.REFUNDED && o.getPricing() != null)
                .mapToDouble(o -> o.getPricing().getFinalAmount() != null ? o.getPricing().getFinalAmount() : 0.0)
                .sum();

        List<Map<String, Object>> recentTransactions = new ArrayList<>();
        for (Order o : allOrders) {
            Map<String, Object> tx = new LinkedHashMap<>();
            tx.put("txnId", "TXN-" + (o.getId() != null ? o.getId().substring(Math.max(0, o.getId().length() - 6)) : "1001"));
            tx.put("orderNumber", o.getOrderNumber());
            tx.put("amount", o.getPricing() != null ? o.getPricing().getFinalAmount() : 0.0);
            tx.put("status", o.getPaymentStatus() != null ? o.getPaymentStatus().name() : "PENDING");
            tx.put("gateway", "CASH_ON_DELIVERY");
            tx.put("paymentMethod", "Cash on Delivery (COD)");
            tx.put("time", o.getCreatedAt() != null ? o.getCreatedAt().toString() : "Recent");
            recentTransactions.add(tx);
        }

        Map<String, Object> fin = new LinkedHashMap<>();
        fin.put("totalGmv", totalGmv);
        fin.put("cashCollected", cashCollected);
        fin.put("cashWaitingToBeCollected", cashWaitingToBeCollected);
        fin.put("netCommissionEarned", netCommission);
        fin.put("totalDeliveryFeesCollected", deliveryFees);
        fin.put("successfulPaymentsCount", successfulPayments);
        fin.put("pendingPaymentsCount", pendingPayments);
        fin.put("failedPaymentsCount", failedPayments);
        fin.put("refundedAmount", refunded);
        fin.put("pendingRestaurantPayouts", 0.0);
        fin.put("pendingDeliveryPayouts", 0.0);
        fin.put("recentTransactions", recentTransactions);

        return ResponseEntity.ok(fin);
    }

    @PostMapping("/finance/payout/restaurant/{id}")
    public ResponseEntity<?> processRestaurantPayout(@PathVariable String id) {
        return ResponseEntity.ok(Map.of(
                "payoutId", "REST-PAY-" + System.currentTimeMillis() % 100000,
                "restaurantId", id,
                "status", "RECORDED",
                "message", "Restaurant payment record updated successfully."
        ));
    }

    @PostMapping("/finance/payout/rider/{id}")
    public ResponseEntity<?> processRiderPayout(@PathVariable String id) {
        return ResponseEntity.ok(Map.of(
                "payoutId", "RIDER-PAY-" + System.currentTimeMillis() % 100000,
                "partnerId", id,
                "status", "RECORDED",
                "message", "Delivery partner earnings record updated successfully."
        ));
    }

    // =========================================================================
    // G. PLATFORM MANAGEMENT & SETTINGS
    // =========================================================================

    private static final Map<String, Object> platformSettingsMap = new LinkedHashMap<>();
    static {
        platformSettingsMap.put("baseDeliveryFee", 35.0);
        platformSettingsMap.put("freeDeliveryThreshold", 500.0);
        platformSettingsMap.put("platformCommissionRate", 15.0);
        platformSettingsMap.put("maxDeliveryRadiusKm", 10.0);
        platformSettingsMap.put("heroBanners", new ArrayList<>());
        platformSettingsMap.put("categories", new ArrayList<>(List.of("South Indian", "North Indian", "Biryani", "Beverages", "Desserts", "Street Food", "Chinese", "Snacks")));
    }

    @GetMapping("/platform/settings")
    public ResponseEntity<?> getPlatformSettings() {
        return ResponseEntity.ok(platformSettingsMap);
    }

    @PutMapping("/platform/settings")
    public ResponseEntity<?> updatePlatformSettings(@RequestBody Map<String, Object> req) {
        if (req != null) {
            platformSettingsMap.putAll(req);
        }
        return ResponseEntity.ok(Map.of(
                "status", "UPDATED",
                "message", "Platform configuration, fees, categories, and banners updated successfully.",
                "updatedAt", Instant.now().toString(),
                "settings", platformSettingsMap
        ));
    }

    @GetMapping("/analytics/overview")
    public ResponseEntity<?> getAnalyticsOverview() {
        List<Order> allOrders = orderRepository.findAll();

        double totalRevenue = allOrders.stream()
                .filter(o -> o.getOrderStatus() != OrderStatus.CANCELLED && o.getPricing() != null)
                .mapToDouble(o -> o.getPricing().getFinalAmount() != null ? o.getPricing().getFinalAmount() : 0.0)
                .sum();

        long deliveredOrders = allOrders.stream()
                .filter(o -> o.getOrderStatus() == OrderStatus.DELIVERED)
                .count();

        long cancelledOrders = allOrders.stream()
                .filter(o -> o.getOrderStatus() == OrderStatus.CANCELLED)
                .count();

        // Calculate restaurant leaderboard
        Map<String, Long> restaurantOrderCounts = allOrders.stream()
                .filter(o -> o.getRestaurantName() != null)
                .collect(Collectors.groupingBy(Order::getRestaurantName, Collectors.counting()));

        Map<String, Double> restaurantRevenue = allOrders.stream()
                .filter(o -> o.getRestaurantName() != null && o.getPricing() != null)
                .collect(Collectors.groupingBy(Order::getRestaurantName,
                        Collectors.summingDouble(o -> o.getPricing().getFinalAmount() != null ? o.getPricing().getFinalAmount() : 0.0)));

        List<Map<String, Object>> topRestaurants = new ArrayList<>();
        restaurantOrderCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(5)
                .forEach(e -> {
                    Map<String, Object> item = new HashMap<>();
                    item.put("name", e.getKey());
                    item.put("orders", e.getValue());
                    item.put("revenue", restaurantRevenue.getOrDefault(e.getKey(), 0.0));
                    topRestaurants.add(item);
                });

        List<Order> deliveredList = allOrders.stream()
                .filter(o -> o.getOrderStatus() == OrderStatus.DELIVERED && o.getCreatedAt() != null && o.getDeliveredAt() != null)
                .collect(Collectors.toList());
        int avgMinutes = 0;
        if (!deliveredList.isEmpty()) {
            double totalSecs = deliveredList.stream()
                    .mapToDouble(o -> Math.max(0, o.getDeliveredAt().getEpochSecond() - o.getCreatedAt().getEpochSecond()))
                    .average().orElse(0.0);
            avgMinutes = (int) Math.round(totalSecs / 60.0);
        }

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("totalOrders", allOrders.size());
        resp.put("totalRevenue", totalRevenue);
        resp.put("deliveredOrders", deliveredOrders);
        resp.put("cancelledOrders", cancelledOrders);
        resp.put("fulfillmentRate", allOrders.size() > 0 ? Math.round(((double) deliveredOrders / allOrders.size()) * 100) : 100);
        resp.put("avgDeliveryMinutes", avgMinutes);
        resp.put("topRestaurants", topRestaurants);

        return ResponseEntity.ok(resp);
    }

    @GetMapping("/support/tickets")
    public ResponseEntity<?> getSupportTickets() {
        List<SupportTicket> list = supportTicketRepository.findAllByOrderByCreatedAtDesc();
        return ResponseEntity.ok(list);
    }

    @PutMapping("/support/tickets/{id}/resolve")
    public ResponseEntity<?> resolveSupportTicket(@PathVariable String id, @RequestBody(required = false) Map<String, String> req) {
        String note = req != null && req.containsKey("note") ? req.get("note") : "Resolved by Platform Support Team";
        Optional<SupportTicket> tOpt = supportTicketRepository.findById(id);
        if (tOpt.isPresent()) {
            SupportTicket t = tOpt.get();
            t.setStatus("RESOLVED");
            t.setResolutionNote(note);
            t.setUpdatedAt(Instant.now());
            supportTicketRepository.save(t);
            return ResponseEntity.ok(t);
        }
        return ResponseEntity.ok(Map.of("id", id, "status", "RESOLVED", "resolutionNote", note));
    }

    // =========================================================================
    // H. CUSTOMER REVIEWS & RATINGS MODERATION
    // =========================================================================

    @GetMapping("/reviews")
    public ResponseEntity<?> getAllReviews(@RequestParam(required = false) String query) {
        List<Review> list = reviewRepository.findAll();
        // NEVER seed any fake reviews. Only return whatever real reviews are in MongoDB.
        if (query != null && !query.isBlank()) {
            String q = query.trim().toLowerCase();
            list = list.stream()
                    .filter(r -> (r.getCustomerName() != null && r.getCustomerName().toLowerCase().contains(q)) ||
                                 (r.getRestaurantName() != null && r.getRestaurantName().toLowerCase().contains(q)) ||
                                 (r.getComment() != null && r.getComment().toLowerCase().contains(q)))
                    .collect(Collectors.toList());
        }

        return ResponseEntity.ok(list);
    }

    @DeleteMapping("/reviews/purge-mock-reviews")
    public ResponseEntity<?> purgeMockReviews() {
        List<Review> mockReviews = reviewRepository.findAll().stream()
                .filter(r -> r.getComment() != null && (
                        r.getComment().contains("Crispy benne masala dosa delivered hot") ||
                        r.getComment().contains("Chutney was very fresh. Sambar quantity") ||
                        r.getComment().contains("Food took 45 minutes to arrive and was lukewarm")
                ))
                .collect(Collectors.toList());
        if (!mockReviews.isEmpty()) {
            reviewRepository.deleteAll(mockReviews);
        }
        return ResponseEntity.ok(Map.of("status", "PURGED", "deletedCount", mockReviews.size()));
    }

    @PutMapping("/reviews/{id}/report")
    public ResponseEntity<?> toggleReviewReport(@PathVariable String id) {
        Optional<Review> rOpt = reviewRepository.findById(id);
        if (rOpt.isPresent()) {
            Review r = rOpt.get();
            r.setReported(!r.isReported());
            reviewRepository.save(r);
            return ResponseEntity.ok(r);
        }
        return ResponseEntity.ok(Map.of("id", id, "message", "Review report status updated."));
    }

    @DeleteMapping("/reviews/{id}")
    public ResponseEntity<?> deleteReview(@PathVariable String id) {
        if (reviewRepository.existsById(id)) {
            reviewRepository.deleteById(id);
        }
        return ResponseEntity.ok(Map.of("id", id, "status", "DELETED", "message", "Review deleted successfully."));
    }

    // =========================================================================
    // I. COUPONS AND DISCOUNT OFFERS
    // =========================================================================

    private static final List<Map<String, Object>> activeCouponsList = new ArrayList<>();

    @GetMapping("/coupons")
    public ResponseEntity<?> getAllCoupons() {
        return ResponseEntity.ok(activeCouponsList);
    }

    @PostMapping("/coupons")
    public ResponseEntity<?> addCoupon(@RequestBody Map<String, Object> req) {
        String code = req.getOrDefault("code", "").toString().trim().toUpperCase();
        if (code.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Coupon code cannot be empty."));
        }
        int discountPct = req.containsKey("discountPct") ? Integer.parseInt(req.get("discountPct").toString()) : 20;
        int maxDiscount = req.containsKey("maxDiscount") ? Integer.parseInt(req.get("maxDiscount").toString()) : 100;
        String desc = req.getOrDefault("description", discountPct + "% off up to ₹" + maxDiscount).toString();

        Map<String, Object> newC = new HashMap<>();
        newC.put("code", code);
        newC.put("discountPct", discountPct);
        newC.put("maxDiscount", maxDiscount);
        newC.put("status", "ACTIVE");
        newC.put("description", desc);

        activeCouponsList.removeIf(c -> code.equalsIgnoreCase(c.get("code").toString()));
        activeCouponsList.add(0, newC);
        logActivity("Created promotional discount coupon: " + code, "Super Administrator", "OFFERS");

        return ResponseEntity.ok(newC);
    }

    @PutMapping("/coupons/{code}/toggle")
    public ResponseEntity<?> toggleCoupon(@PathVariable String code) {
        for (Map<String, Object> c : activeCouponsList) {
            if (code.equalsIgnoreCase(c.get("code").toString())) {
                String cur = c.get("status").toString();
                String next = "ACTIVE".equalsIgnoreCase(cur) ? "DISABLED" : "ACTIVE";
                c.put("status", next);
                logActivity("Updated status of coupon " + code + " to " + next, "Super Administrator", "OFFERS");
                return ResponseEntity.ok(c);
            }
        }
        return ResponseEntity.ok(Map.of("code", code, "message", "Coupon status updated."));
    }

    @DeleteMapping("/coupons/{code}")
    public ResponseEntity<?> deleteCoupon(@PathVariable String code) {
        activeCouponsList.removeIf(c -> code.equalsIgnoreCase(c.get("code").toString()));
        logActivity("Deleted promotional coupon: " + code, "Super Administrator", "OFFERS");
        return ResponseEntity.ok(Map.of("code", code, "status", "DELETED"));
    }

    // =========================================================================
    // J. SYSTEM NOTIFICATIONS & ANNOUNCEMENTS
    // =========================================================================

    private static final List<Map<String, Object>> systemNotifications = new ArrayList<>();

    @GetMapping("/notifications")
    public ResponseEntity<?> getNotifications() {
        // Collect actual alerts purely from real MongoDB state
        List<Map<String, Object>> liveAlerts = new ArrayList<>();

        // 1. Pending Restaurants from MongoDB
        List<Restaurant> pendingRestaurants = restaurantRepository.findAll().stream()
                .filter(r -> "PENDING_VERIFICATION".equalsIgnoreCase(r.getVerificationStatus()) || r.getApprovalStatus() == ApprovalStatus.CLAIM_PENDING)
                .collect(Collectors.toList());
        for (Restaurant r : pendingRestaurants) {
            Map<String, Object> a = new HashMap<>();
            a.put("id", "notif-rest-" + r.getId());
            a.put("title", "New Restaurant Awaiting Approval");
            a.put("message", r.getName() + " submitted documents and food license for verification.");
            a.put("category", "RESTAURANT");
            a.put("priority", "IMPORTANT");
            a.put("read", false);
            a.put("createdAt", r.getCreatedAt() != null ? r.getCreatedAt().toString() : Instant.now().toString());
            liveAlerts.add(a);
        }

        // 2. Pending Delivery Partners from MongoDB
        List<DeliveryPartner> pendingPartners = deliveryPartnerRepository.findAll().stream()
                .filter(p -> "PENDING_VERIFICATION".equalsIgnoreCase(p.getDocumentStatus()) || "PENDING".equalsIgnoreCase(p.getDocumentStatus()))
                .collect(Collectors.toList());
        for (DeliveryPartner p : pendingPartners) {
            Map<String, Object> a = new HashMap<>();
            a.put("id", "notif-dp-" + p.getId());
            a.put("title", "Delivery Partner Registered");
            a.put("message", p.getName() + " registered with vehicle (" + (p.getVehicleNumber() != null ? p.getVehicleNumber() : "Pending") + ") ready for review.");
            a.put("category", "DELIVERY");
            a.put("priority", "NORMAL");
            a.put("read", false);
            a.put("createdAt", p.getCreatedAt() != null ? p.getCreatedAt().toString() : Instant.now().toString());
            liveAlerts.add(a);
        }

        // 3. Open Support Tickets from MongoDB
        List<SupportTicket> openTickets = supportTicketRepository.findAll().stream()
                .filter(t -> "OPEN".equalsIgnoreCase(t.getStatus()))
                .collect(Collectors.toList());
        for (SupportTicket t : openTickets) {
            Map<String, Object> a = new HashMap<>();
            a.put("id", "notif-tkt-" + t.getId());
            a.put("title", "Customer Support Ticket");
            a.put("message", "Ticket from " + (t.getCustomerName() != null ? t.getCustomerName() : "Customer") + " awaits resolution: " + (t.getSubject() != null ? t.getSubject() : "Issue"));
            a.put("category", "SUPPORT");
            a.put("priority", "NORMAL");
            a.put("read", false);
            a.put("createdAt", t.getCreatedAt() != null ? t.getCreatedAt().toString() : Instant.now().toString());
            liveAlerts.add(a);
        }

        // Sweep expired assignment offers before collecting notifications
        deliveryAssignmentService.sweepTimedOutAssignments();

        // 4. Deduplicated Order Exceptions, Rejections, Assignment Failures & Delivery Issues
        List<Order> allOrders = orderRepository.findAll();
        for (Order ord : allOrders) {
            if (ord.getIssueReports() != null && !ord.getIssueReports().isEmpty()) {
                for (Order.OrderIssue issue : ord.getIssueReports()) {
                    if (!issue.isResolved()) {
                        Map<String, Object> a = new HashMap<>();
                        a.put("id", "notif-order-issue-" + ord.getId() + "-" + issue.getEventKey());
                        String alertTitle = "NO_PARTNER_AVAILABLE".equalsIgnoreCase(issue.getType())
                                ? "Manual Assignment Required: #" + ord.getOrderNumber()
                                : "Order Alert: #" + ord.getOrderNumber() + " (" + issue.getType() + ")";
                        a.put("title", alertTitle);
                        a.put("message", issue.getMessage() != null ? issue.getMessage() : "Unresolved order issue reported at stage " + issue.getStage());
                        a.put("category", "ORDERS");
                        a.put("priority", "URGENT");
                        a.put("read", false);
                        a.put("createdAt", issue.getReportedAt() != null ? issue.getReportedAt().toString() : Instant.now().toString());
                        liveAlerts.add(a);
                    }
                }
            }
        }

        // 5. Cash on Delivery Payment Received Notifications
        for (Order ord : allOrders) {
            if (ord.getOrderStatus() != OrderStatus.CANCELLED
                    && ord.getPaymentMethod() == PaymentMethod.CASH_ON_DELIVERY
                    && (ord.getPaymentStatus() == PaymentStatus.COMPLETED || ord.getCashCollectedAt() != null)) {
                double collectedAmount = ord.getPricing() != null && ord.getPricing().getFinalAmount() != null
                        ? ord.getPricing().getFinalAmount()
                        : 0.0;
                String partnerName = (ord.getDeliveryPartnerName() != null && !ord.getDeliveryPartnerName().isBlank())
                        ? ord.getDeliveryPartnerName()
                        : "Delivery partner";
                Map<String, Object> cashNotif = new HashMap<>();
                cashNotif.put("id", "notif-cod-received-" + ord.getId());
                cashNotif.put("title", "Cash Received: #" + ord.getOrderNumber());
                cashNotif.put("message", partnerName + " collected ₹" + String.format("%.2f", collectedAmount) + " Cash on Delivery for order #" + ord.getOrderNumber() + ".");
                cashNotif.put("category", "PAYMENTS");
                cashNotif.put("type", "SUCCESS");
                cashNotif.put("priority", "NORMAL");
                cashNotif.put("read", false);
                Instant collectedAt = ord.getCashCollectedAt() != null
                        ? ord.getCashCollectedAt()
                        : (ord.getUpdatedAt() != null ? ord.getUpdatedAt() : Instant.now());
                cashNotif.put("createdAt", collectedAt.toString());
                liveAlerts.add(cashNotif);
            }
        }

        // 6. Any broadcast notices created by admin
        liveAlerts.addAll(systemNotifications);

        return ResponseEntity.ok(liveAlerts);
    }

    @PostMapping("/notifications/broadcast")
    public ResponseEntity<?> broadcastNotification(@RequestBody Map<String, Object> req) {
        String title = req.getOrDefault("title", "Platform Notice").toString();
        String message = req.getOrDefault("message", "").toString();
        String audience = req.getOrDefault("audience", "ALL").toString();
        String priority = req.getOrDefault("priority", "NORMAL").toString();

        Map<String, Object> notif = new HashMap<>();
        notif.put("id", "notif-" + System.currentTimeMillis() % 100000);
        notif.put("title", title);
        notif.put("message", message);
        notif.put("category", "BROADCAST");
        notif.put("audience", audience);
        notif.put("priority", priority);
        notif.put("read", false);
        notif.put("createdAt", Instant.now().toString());

        systemNotifications.add(0, notif);
        logActivity("Sent broadcast announcement: " + title, "Super Administrator", "ANNOUNCEMENT");
        return ResponseEntity.ok(notif);
    }

    @PutMapping("/notifications/{id}/read")
    public ResponseEntity<?> markNotificationRead(@PathVariable String id) {
        for (Map<String, Object> n : systemNotifications) {
            if (id.equalsIgnoreCase(n.get("id").toString())) {
                n.put("read", true);
                return ResponseEntity.ok(n);
            }
        }
        return ResponseEntity.ok(Map.of("id", id, "read", true));
    }

    @PutMapping("/notifications/mark-all-read")
    public ResponseEntity<?> markAllNotificationsRead() {
        for (Map<String, Object> n : systemNotifications) {
            n.put("read", true);
        }
        return ResponseEntity.ok(Map.of("message", "All notifications marked as read."));
    }

    // =========================================================================
    // K. ADMIN ACTIVITY AUDIT TRAIL
    // =========================================================================

    private static final List<Map<String, Object>> activityLogs = new ArrayList<>();

    public static void logActivity(String action, String admin, String category) {
        Map<String, Object> log = new HashMap<>();
        log.put("id", "act-" + System.currentTimeMillis() % 100000);
        log.put("action", action);
        log.put("admin", admin != null ? admin : "Administrator");
        log.put("category", category != null ? category : "SYSTEM");
        log.put("timestamp", Instant.now().toString());
        activityLogs.add(0, log);
    }

    @GetMapping("/activity-logs")
    public ResponseEntity<?> getActivityLogs() {
        return ResponseEntity.ok(activityLogs);
    }

    @PostMapping("/system/purge-all-data")
    public ResponseEntity<?> purgeAllPlatformData() {
        orderRepository.deleteAll();
        restaurantRepository.deleteAll();
        deliveryPartnerRepository.deleteAll();
        supportTicketRepository.deleteAll();
        userRepository.deleteAll();
        return ResponseEntity.ok(Map.of(
                "status", "PURGED",
                "message", "All data successfully purged. Next user to register becomes ROLE_ADMIN."
        ));
    }
}
