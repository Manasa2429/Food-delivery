package com.foodiego.backend;

import com.foodiego.backend.controllers.AdminPlatformController;
import com.foodiego.backend.controllers.DeliveryPartnerController;
import com.foodiego.backend.models.*;
import com.foodiego.backend.repository.*;
import com.foodiego.backend.services.DeliveryAssignmentService;
import com.foodiego.backend.services.ReviewService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.test.util.ReflectionTestUtils;

import java.lang.reflect.Proxy;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.*;

import static org.junit.jupiter.api.Assertions.*;

public class DeliveryAssignmentFlowTests {

    private Map<String, Order> orderStore;
    private Map<String, DeliveryPartner> partnerStore;
    private Map<String, User> userStore;
    private Map<String, Restaurant> restaurantStore;
    private Map<String, Review> reviewStore;
    private Map<String, MenuItem> menuItemStore;

    private DeliveryPartnerRepository deliveryPartnerRepository;
    private OrderRepository orderRepository;
    private UserRepository userRepository;
    private RestaurantRepository restaurantRepository;
    private ReviewRepository reviewRepository;
    private MenuItemRepository menuItemRepository;
    private DeliveryAssignmentService deliveryAssignmentService;
    private ReviewService reviewService;
    private AdminPlatformController adminController;
    private DeliveryPartnerController deliveryController;

    private DeliveryPartner partnerA;
    private DeliveryPartner partnerB;
    private DeliveryPartner offlinePartner;
    private Order acceptedOrder;

    private Authentication adminAuth;
    private Authentication partnerAAuth;
    private Authentication partnerBAuth;

    @BeforeEach
    @SuppressWarnings("unchecked")
    void setup() {
        orderStore = new ConcurrentHashMap<>();
        partnerStore = new ConcurrentHashMap<>();
        userStore = new ConcurrentHashMap<>();
        restaurantStore = new ConcurrentHashMap<>();
        reviewStore = new ConcurrentHashMap<>();
        menuItemStore = new ConcurrentHashMap<>();

        orderRepository = (OrderRepository) Proxy.newProxyInstance(
                OrderRepository.class.getClassLoader(),
                new Class<?>[]{OrderRepository.class},
                (proxy, method, args) -> switch (method.getName()) {
                    case "findById" -> Optional.ofNullable(orderStore.get(args[0]));
                    case "save" -> {
                        Order o = (Order) args[0];
                        if (o.getId() == null) o.setId(UUID.randomUUID().toString());
                        orderStore.put(o.getId(), o);
                        yield o;
                    }
                    case "findAll" -> new ArrayList<>(orderStore.values());
                    case "findByDeliveryPartnerIdOrderByCreatedAtDesc" -> {
                        String pid = (String) args[0];
                        yield orderStore.values().stream()
                                .filter(o -> pid.equals(o.getDeliveryPartnerId()))
                                .toList();
                    }
                    case "findByOrderStatusInOrderByCreatedAtDesc" -> {
                        Collection<OrderStatus> statuses = (Collection<OrderStatus>) args[0];
                        yield orderStore.values().stream()
                                .filter(o -> statuses.contains(o.getOrderStatus()))
                                .toList();
                    }
                    default -> throw new UnsupportedOperationException("Unmocked OrderRepository method: " + method.getName());
                });

        deliveryPartnerRepository = (DeliveryPartnerRepository) Proxy.newProxyInstance(
                DeliveryPartnerRepository.class.getClassLoader(),
                new Class<?>[]{DeliveryPartnerRepository.class},
                (proxy, method, args) -> switch (method.getName()) {
                    case "findById" -> Optional.ofNullable(partnerStore.get(args[0]));
                    case "findByEmail" -> {
                        String em = ((String) args[0]).toLowerCase();
                        yield partnerStore.values().stream()
                                .filter(p -> p.getEmail() != null && p.getEmail().equalsIgnoreCase(em))
                                .findFirst();
                    }
                    case "findByUserId" -> {
                        String uid = (String) args[0];
                        yield partnerStore.values().stream()
                                .filter(p -> uid.equals(p.getUserId()))
                                .findFirst();
                    }
                    case "findAll" -> new ArrayList<>(partnerStore.values());
                    case "save" -> {
                        DeliveryPartner p = (DeliveryPartner) args[0];
                        if (p.getId() == null) p.setId(UUID.randomUUID().toString());
                        partnerStore.put(p.getId(), p);
                        yield p;
                    }
                    default -> throw new UnsupportedOperationException("Unmocked DeliveryPartnerRepository method: " + method.getName());
                });

        userRepository = (UserRepository) Proxy.newProxyInstance(
                UserRepository.class.getClassLoader(),
                new Class<?>[]{UserRepository.class},
                (proxy, method, args) -> switch (method.getName()) {
                    case "findByEmail" -> {
                        String em = ((String) args[0]).toLowerCase();
                        yield userStore.values().stream()
                                .filter(u -> u.getEmail() != null && u.getEmail().equalsIgnoreCase(em))
                                .findFirst();
                    }
                    case "findById" -> Optional.ofNullable(userStore.get(args[0]));
                    default -> throw new UnsupportedOperationException("Unmocked UserRepository method: " + method.getName());
                });

        restaurantRepository = (RestaurantRepository) Proxy.newProxyInstance(
                RestaurantRepository.class.getClassLoader(),
                new Class<?>[]{RestaurantRepository.class},
                (proxy, method, args) -> switch (method.getName()) {
                    case "findById" -> Optional.ofNullable(restaurantStore.get(args[0]));
                    case "findAll" -> new ArrayList<>(restaurantStore.values());
                    case "save" -> {
                        Restaurant r = (Restaurant) args[0];
                        if (r.getId() == null) r.setId(UUID.randomUUID().toString());
                        restaurantStore.put(r.getId(), r);
                        yield r;
                    }
                    default -> throw new UnsupportedOperationException("Unmocked RestaurantRepository method: " + method.getName());
                });

        reviewRepository = (ReviewRepository) Proxy.newProxyInstance(
                ReviewRepository.class.getClassLoader(),
                new Class<?>[]{ReviewRepository.class},
                (proxy, method, args) -> switch (method.getName()) {
                    case "save" -> {
                        Review rv = (Review) args[0];
                        if (rv.getId() == null) rv.setId(UUID.randomUUID().toString());
                        reviewStore.put(rv.getId(), rv);
                        yield rv;
                    }
                    case "findByRestaurantIdOrderByCreatedAtDesc" -> {
                        String rid = (String) args[0];
                        yield reviewStore.values().stream()
                                .filter(rv -> rid.equals(rv.getRestaurantId()))
                                .toList();
                    }
                    case "findByDeliveryPartnerId" -> {
                        String dpid = (String) args[0];
                        yield reviewStore.values().stream()
                                .filter(rv -> dpid.equals(rv.getDeliveryPartnerId()))
                                .toList();
                    }
                    case "findByOrderIdIn" -> {
                        Collection<String> oids = (Collection<String>) args[0];
                        yield reviewStore.values().stream()
                                .filter(rv -> oids.contains(rv.getOrderId()))
                                .toList();
                    }
                    default -> throw new UnsupportedOperationException("Unmocked ReviewRepository method: " + method.getName());
                });

        deliveryAssignmentService = new DeliveryAssignmentService();
        ReflectionTestUtils.setField(deliveryAssignmentService, "deliveryPartnerRepository", deliveryPartnerRepository);
        ReflectionTestUtils.setField(deliveryAssignmentService, "orderRepository", orderRepository);

        menuItemRepository = (MenuItemRepository) Proxy.newProxyInstance(
                MenuItemRepository.class.getClassLoader(),
                new Class<?>[]{MenuItemRepository.class},
                (proxy, method, args) -> switch (method.getName()) {
                    case "findByRestaurantId" -> {
                        String rid = (String) args[0];
                        yield menuItemStore.values().stream()
                                .filter(m -> rid.equals(m.getRestaurantId()))
                                .toList();
                    }
                    case "saveAll" -> {
                        Iterable<MenuItem> items = (Iterable<MenuItem>) args[0];
                        List<MenuItem> saved = new ArrayList<>();
                        for (MenuItem m : items) {
                            menuItemStore.put(m.getId(), m);
                            saved.add(m);
                        }
                        yield saved;
                    }
                    default -> throw new UnsupportedOperationException("Unmocked MenuItemRepository method: " + method.getName());
                });

        reviewService = new ReviewService();
        ReflectionTestUtils.setField(reviewService, "reviewRepository", reviewRepository);
        ReflectionTestUtils.setField(reviewService, "userRepository", userRepository);
        ReflectionTestUtils.setField(reviewService, "restaurantRepository", restaurantRepository);
        ReflectionTestUtils.setField(reviewService, "orderRepository", orderRepository);
        ReflectionTestUtils.setField(reviewService, "deliveryPartnerRepository", deliveryPartnerRepository);
        ReflectionTestUtils.setField(reviewService, "menuItemRepository", menuItemRepository);

        adminController = new AdminPlatformController();
        ReflectionTestUtils.setField(adminController, "userRepository", userRepository);
        ReflectionTestUtils.setField(adminController, "deliveryPartnerRepository", deliveryPartnerRepository);
        ReflectionTestUtils.setField(adminController, "orderRepository", orderRepository);
        ReflectionTestUtils.setField(adminController, "deliveryAssignmentService", deliveryAssignmentService);
        ReflectionTestUtils.setField(adminController, "restaurantRepository", restaurantRepository);
        ReflectionTestUtils.setField(adminController, "supportTicketRepository", Proxy.newProxyInstance(
                SupportTicketRepository.class.getClassLoader(),
                new Class<?>[]{SupportTicketRepository.class},
                (proxy, method, args) -> "findAll".equals(method.getName()) ? Collections.emptyList() : null
        ));

        deliveryController = new DeliveryPartnerController();
        ReflectionTestUtils.setField(deliveryController, "deliveryPartnerRepository", deliveryPartnerRepository);
        ReflectionTestUtils.setField(deliveryController, "orderRepository", orderRepository);
        ReflectionTestUtils.setField(deliveryController, "restaurantRepository", restaurantRepository);
        ReflectionTestUtils.setField(deliveryController, "userRepository", userRepository);
        ReflectionTestUtils.setField(deliveryController, "deliveryAssignmentService", deliveryAssignmentService);

        userStore.put("u-admin", User.builder().id("u-admin").email("admin@foodwala.com").role(Role.ROLE_ADMIN).build());
        userStore.put("u-cust", User.builder().id("cust-1").name("ram").email("ram@foodwala.com").role(Role.ROLE_CUSTOMER).build());
        userStore.put("u-owner", User.builder().id("u-owner").name("Manasa").email("owner@foodwala.com").phone("9988776655").role(Role.ROLE_RESTAURANT).build());
        restaurantStore.put("rest-1", Restaurant.builder().id("rest-1").ownerId("u-owner").name("Thuraka's restaurant").rating(0.0).reviewCount(0).build());
        menuItemStore.put("item-1", MenuItem.builder().id("item-1").restaurantId("rest-1").name("egg").price(30.0).build());

        partnerA = DeliveryPartner.builder()
                .id("dp-a").userId("u-a").name("Partner A").email("pa@foodwala.com")
                .phone("9000000001").vehicleType("Two Wheeler").vehicleNumber("KA01A1111")
                .documentStatus("VERIFIED").isActive(true).isOnline(true).dutyStatus("AVAILABLE")
                .currentLatitude(12.9716).currentLongitude(77.5946)
                .build();
        partnerB = DeliveryPartner.builder()
                .id("dp-b").userId("u-b").name("Partner B").email("pb@foodwala.com")
                .phone("9000000002").vehicleType("Two Wheeler").vehicleNumber("KA01B2222")
                .documentStatus("VERIFIED").isActive(true).isOnline(true).dutyStatus("AVAILABLE")
                .currentLatitude(12.9720).currentLongitude(77.5950)
                .build();
        offlinePartner = DeliveryPartner.builder()
                .id("dp-off").userId("u-off").name("Offline Partner").email("poff@foodwala.com")
                .documentStatus("VERIFIED").isActive(true).isOnline(false).dutyStatus("OFFLINE")
                .build();

        partnerStore.put(partnerA.getId(), partnerA);
        partnerStore.put(partnerB.getId(), partnerB);
        partnerStore.put(offlinePartner.getId(), offlinePartner);

        acceptedOrder = Order.builder()
                .id("ord-1").orderNumber("ORD-1001")
                .restaurantId("rest-1").restaurantName("Thuraka's restaurant").restaurantAddress("BTM Layout")
                .customerId("cust-1").customerName("ram")
                .orderStatus(OrderStatus.RESTAURANT_ACCEPTED)
                .deliveryStatus("UNASSIGNED")
                .paymentMethod(PaymentMethod.CASH_ON_DELIVERY)
                .paymentStatus(PaymentStatus.PENDING)
                .pricing(Order.PricingSummary.builder().finalAmount(199.0).deliveryFee(35.0).build())
                .deliveryOtp("5678")
                .restaurantAcceptedAt(Instant.now())
                .createdAt(Instant.now())
                .build();
        orderStore.put(acceptedOrder.getId(), acceptedOrder);

        adminAuth = new UsernamePasswordAuthenticationToken("admin@foodwala.com", "pw");
        partnerAAuth = new UsernamePasswordAuthenticationToken("pa@foodwala.com", "pw");
        partnerBAuth = new UsernamePasswordAuthenticationToken("pb@foodwala.com", "pw");
    }

    @Test
    @SuppressWarnings("unchecked")
    void testFirstTimeAdminAssignmentAndDeduplication() {
        ResponseEntity<?> res = adminController.assignDeliveryPartner(adminAuth, "ord-1", Map.of("partnerId", "dp-a"));
        assertEquals(HttpStatus.OK, res.getStatusCode());

        Order updated = orderStore.get("ord-1");
        assertNull(updated.getDeliveryPartnerId()); // Must NOT mark accepted automatically
        assertEquals("dp-a", updated.getAssignedPartnerId());
        assertEquals("ASSIGNMENT_PENDING", updated.getDeliveryStatus());
        assertEquals(OrderStatus.RESTAURANT_ACCEPTED, updated.getOrderStatus()); // Customer tracking unchanged

        // Partner A sees NEW DELIVERY REQUEST notification & New Delivery Requests item, NOT active delivery
        List<Map<String, Object>> notifs1 = (List<Map<String, Object>>) deliveryController.getNotifications(partnerAAuth).getBody();
        assertTrue(notifs1.stream().anyMatch(n ->
                "NEW DELIVERY REQUEST".equals(n.get("title")) &&
                "A new delivery request has been assigned to you. Please review the order details and accept or reject the request.".equals(n.get("message"))
        ));
        String reqNotifId = (String) notifs1.stream().filter(n -> "NEW DELIVERY REQUEST".equals(n.get("title"))).findFirst().get().get("id");

        // Refresh / retry does NOT duplicate notification
        List<Map<String, Object>> notifs2 = (List<Map<String, Object>>) deliveryController.getNotifications(partnerAAuth).getBody();
        assertEquals(1, notifs2.stream().filter(n -> reqNotifId.equals(n.get("id"))).count());

        List<Map<String, Object>> reqList = (List<Map<String, Object>>) deliveryController.getAvailableRequests(partnerAAuth).getBody();
        assertEquals(1, reqList.size());

        Map<String, Object> activeMap = (Map<String, Object>) deliveryController.getActiveOrder(partnerAAuth).getBody();
        assertEquals(Boolean.FALSE, activeMap.get("hasActiveOrder"));

        // Partner B does NOT see Partner A's targeted request
        List<Map<String, Object>> notifsB = (List<Map<String, Object>>) deliveryController.getNotifications(partnerBAuth).getBody();
        assertFalse(notifsB.stream().anyMatch(n -> "NEW DELIVERY REQUEST".equals(n.get("title"))));
    }

    @Test
    @SuppressWarnings("unchecked")
    void testAdminReassignmentRevokesPartnerAAndFollowsFullLifecycle() {
        // 1. Admin assigns Partner A -> Partner A accepts -> moves to Accepted Delivery
        adminController.assignDeliveryPartner(adminAuth, "ord-1", Map.of("partnerId", "dp-a"));
        assertEquals(HttpStatus.OK, deliveryController.acceptOrder(partnerAAuth, "ord-1").getStatusCode());
        assertEquals("dp-a", acceptedOrder.getDeliveryPartnerId());
        assertEquals("PARTNER_ACCEPTED", acceptedOrder.getDeliveryStatus());
        assertEquals("ON_DELIVERY", partnerA.getDutyStatus());
        assertEquals(OrderStatus.RESTAURANT_ACCEPTED, acceptedOrder.getOrderStatus()); // Not OUT_FOR_DELIVERY yet

        // 1b. Reassignment MUST be blocked once accepted by Partner A if no issue has been reported
        ResponseEntity<?> blockedReassign = adminController.assignDeliveryPartner(adminAuth, "ord-1", Map.of("partnerId", "dp-b"));
        assertEquals(HttpStatus.CONFLICT, blockedReassign.getStatusCode());
        assertEquals("dp-a", acceptedOrder.getDeliveryPartnerId());

        // 1c. Partner A reports PICKUP_FAILED -> Admin receives alert -> Reassignment is now unlocked
        assertEquals(HttpStatus.OK, deliveryController.reportOrderIssue(
                partnerAAuth,
                "ord-1",
                Map.of("type", "PICKUP_FAILED", "reason", "Kitchen delayed")
        ).getStatusCode());
        List<Map<String, Object>> adminNotifsBeforeReassign = (List<Map<String, Object>>) adminController.getNotifications().getBody();
        assertTrue(adminNotifsBeforeReassign.stream().anyMatch(n ->
                String.valueOf(n.get("title")).contains("PICKUP_FAILED")));

        // 2. Admin reassigns Partner A -> Partner B (now allowed)
        ResponseEntity<?> reassignRes = adminController.assignDeliveryPartner(adminAuth, "ord-1", Map.of("partnerId", "dp-b"));
        assertEquals(HttpStatus.OK, reassignRes.getStatusCode());
        assertTrue(acceptedOrder.getIssueReports().stream().allMatch(Order.OrderIssue::isResolved));

        List<Map<String, Object>> adminNotifsAfterReassign = (List<Map<String, Object>>) adminController.getNotifications().getBody();
        assertFalse(adminNotifsAfterReassign.stream().anyMatch(n ->
                String.valueOf(n.get("title")).contains("PICKUP_FAILED")));

        assertNull(acceptedOrder.getDeliveryPartnerId()); // Partner A cleared
        assertEquals("dp-b", acceptedOrder.getAssignedPartnerId());
        assertEquals("ASSIGNMENT_PENDING", acceptedOrder.getDeliveryStatus());
        assertEquals("AVAILABLE", partnerA.getDutyStatus()); // Partner A restored
        assertEquals(OrderStatus.RESTAURANT_ACCEPTED, acceptedOrder.getOrderStatus()); // Customer tracking unchanged

        // 3. Partner B sees NEW DELIVERY REQUEST; Partner A sees Assignment Changed (never NEW DELIVERY REQUEST)
        List<Map<String, Object>> notifsB = (List<Map<String, Object>>) deliveryController.getNotifications(partnerBAuth).getBody();
        assertTrue(notifsB.stream().anyMatch(n -> "NEW DELIVERY REQUEST".equals(n.get("title"))));

        List<Map<String, Object>> notifsA = (List<Map<String, Object>>) deliveryController.getNotifications(partnerAAuth).getBody();
        assertFalse(notifsA.stream().anyMatch(n -> "NEW DELIVERY REQUEST".equals(n.get("title"))));
        assertTrue(notifsA.stream().anyMatch(n -> "Assignment Changed".equals(n.get("title"))));

        // Partner B sees it in requests, NOT active-order
        assertEquals(1, ((List<?>) deliveryController.getAvailableRequests(partnerBAuth).getBody()).size());
        assertEquals(Boolean.FALSE, ((Map<?, ?>) deliveryController.getActiveOrder(partnerBAuth).getBody()).get("hasActiveOrder"));

        // Partner A cannot accept, pick up, collect cash, or deliver after reassignment
        assertEquals(HttpStatus.CONFLICT, deliveryController.acceptOrder(partnerAAuth, "ord-1").getStatusCode());
        assertEquals(HttpStatus.FORBIDDEN, deliveryController.confirmPickup(partnerAAuth, "ord-1").getStatusCode());
        assertEquals(HttpStatus.FORBIDDEN, deliveryController.confirmCashCollection(partnerAAuth, "ord-1").getStatusCode());
        assertEquals(HttpStatus.FORBIDDEN, deliveryController.confirmDelivery(partnerAAuth, "ord-1", Map.of("otp", "5678")).getStatusCode());

        // 4. Partner B cannot confirm pickup before accepting
        assertEquals(HttpStatus.FORBIDDEN, deliveryController.confirmPickup(partnerBAuth, "ord-1").getStatusCode());

        // 5. Partner B accepts -> moves to Accepted Delivery and exposes real restaurant owner phone
        assertEquals(HttpStatus.OK, deliveryController.acceptOrder(partnerBAuth, "ord-1").getStatusCode());
        assertEquals("dp-b", acceptedOrder.getDeliveryPartnerId());
        assertEquals("PARTNER_ACCEPTED", acceptedOrder.getDeliveryStatus());
        assertEquals(OrderStatus.RESTAURANT_ACCEPTED, acceptedOrder.getOrderStatus());
        Map<String, Object> activeB = (Map<String, Object>) deliveryController.getActiveOrder(partnerBAuth).getBody();
        assertEquals("9988776655", activeB.get("restaurantPhone"));

        // 6. Partner B confirms food pickup -> OUT_FOR_DELIVERY
        assertEquals(HttpStatus.OK, deliveryController.confirmPickup(partnerBAuth, "ord-1").getStatusCode());
        assertEquals(OrderStatus.OUT_FOR_DELIVERY, acceptedOrder.getOrderStatus());

        // 7. COD separation, Admin Cash Received notification & OTP completion
        assertEquals(HttpStatus.BAD_REQUEST, deliveryController.confirmDelivery(partnerBAuth, "ord-1", Map.of("otp", "5678")).getStatusCode());
        assertEquals(HttpStatus.OK, deliveryController.confirmCashCollection(partnerBAuth, "ord-1").getStatusCode());
        List<Map<String, Object>> adminCashAlerts = (List<Map<String, Object>>) adminController.getNotifications().getBody();
        assertTrue(adminCashAlerts.stream().anyMatch(n -> "Cash Received: #ORD-1001".equals(n.get("title"))));
        assertEquals(OrderStatus.OUT_FOR_DELIVERY, acceptedOrder.getOrderStatus());
        assertEquals(HttpStatus.BAD_REQUEST, deliveryController.confirmDelivery(partnerBAuth, "ord-1", Map.of("otp", "4829")).getStatusCode());
        assertEquals(HttpStatus.OK, deliveryController.confirmDelivery(partnerBAuth, "ord-1", Map.of("otp", "5678")).getStatusCode());
        assertEquals(OrderStatus.DELIVERED, acceptedOrder.getOrderStatus());

        // 8. One-time post-delivery rating updates restaurant, delivery partner & individual menu item ratings
        Review reviewReq = Review.builder()
                .restaurantId("rest-1")
                .orderId("ord-1")
                .rating(4)
                .deliveryRating(5)
                .itemRatings(Map.of("item-1", 4))
                .comment("")
                .build();
        Review createdReview = reviewService.createReview("ram@foodwala.com", reviewReq);
        assertEquals("dp-b", createdReview.getDeliveryPartnerId());
        assertTrue(acceptedOrder.isReviewed());
        assertEquals(4.0, restaurantStore.get("rest-1").getRating());
        assertEquals(1, restaurantStore.get("rest-1").getReviewCount());
        assertEquals(5.0, partnerStore.get("dp-b").getRating());
        assertEquals(1, partnerStore.get("dp-b").getTotalRatingsCount());
        assertEquals(4.0, menuItemStore.get("item-1").getRating());
        assertEquals(1, menuItemStore.get("item-1").getReviewCount());

        // Second rating attempt on the same order MUST fail
        assertThrows(IllegalStateException.class, () -> reviewService.createReview("ram@foodwala.com", reviewReq));
    }

    @Test
    void testValidationRejectCascadeAndConcurrency() throws Exception {
        // Offline partner rejected (no notification created)
        assertEquals(HttpStatus.BAD_REQUEST, adminController.assignDeliveryPartner(adminAuth, "ord-1", Map.of("partnerId", "dp-off")).getStatusCode());
        assertNull(acceptedOrder.getAssignedPartnerId());

        // Non-admin rejected
        assertEquals(HttpStatus.FORBIDDEN, adminController.assignDeliveryPartner(partnerAAuth, "ord-1", Map.of("partnerId", "dp-a")).getStatusCode());

        // Assign Partner A -> duplicate assign Partner A returns 409 Conflict
        assertEquals(HttpStatus.OK, adminController.assignDeliveryPartner(adminAuth, "ord-1", Map.of("partnerId", "dp-a")).getStatusCode());
        assertEquals(HttpStatus.CONFLICT, adminController.assignDeliveryPartner(adminAuth, "ord-1", Map.of("partnerId", "dp-a")).getStatusCode());

        // Partner A rejects -> cascades to Partner B via existing cascade mechanism
        assertEquals(HttpStatus.OK, deliveryController.rejectOrder(partnerAAuth, "ord-1", Map.of("reason", "Busy")).getStatusCode());
        assertEquals("dp-b", acceptedOrder.getAssignedPartnerId());
        assertTrue(acceptedOrder.getRejectedPartnerIds().contains("dp-a"));

        // Simultaneous reassignment requests: only one succeeds when targeting same partner
        ExecutorService pool = Executors.newFixedThreadPool(2);
        Future<ResponseEntity<?>> f1 = pool.submit(() -> adminController.assignDeliveryPartner(adminAuth, "ord-1", Map.of("partnerId", "dp-a")));
        Future<ResponseEntity<?>> f2 = pool.submit(() -> adminController.assignDeliveryPartner(adminAuth, "ord-1", Map.of("partnerId", "dp-a")));
        int okCount = (f1.get().getStatusCode() == HttpStatus.OK ? 1 : 0) + (f2.get().getStatusCode() == HttpStatus.OK ? 1 : 0);
        int conflictCount = (f1.get().getStatusCode() == HttpStatus.CONFLICT ? 1 : 0) + (f2.get().getStatusCode() == HttpStatus.CONFLICT ? 1 : 0);
        assertEquals(1, okCount);
        assertEquals(1, conflictCount);
        pool.shutdown();
    }

    @Test
    @SuppressWarnings("unchecked")
    void testTimeoutAndAllPartnersExhaustedAlertsAdminAndResolvesOnManualAssign() {
        // Seed an expired pending offer to Partner A
        acceptedOrder.setDeliveryStatus("ASSIGNMENT_PENDING");
        acceptedOrder.setAssignedPartnerId("dp-a");
        acceptedOrder.setAssignedPartnerName("Partner A");
        acceptedOrder.setAssignmentExpiresAt(Instant.now().minusSeconds(10));
        orderStore.put(acceptedOrder.getId(), acceptedOrder);

        // Scheduled sweep cascades timed-out offer to Partner B
        deliveryAssignmentService.sweepTimedOutAssignments();
        assertEquals("dp-b", acceptedOrder.getAssignedPartnerId());
        assertTrue(acceptedOrder.getRejectedPartnerIds().contains("dp-a"));
        assertEquals("ASSIGNMENT_PENDING", acceptedOrder.getDeliveryStatus());

        // Partner B rejects -> all online partners exhausted -> UNASSIGNED + Urgent Admin notification
        assertEquals(HttpStatus.OK, deliveryController.rejectOrder(partnerBAuth, "ord-1", Map.of("reason", "Too far")).getStatusCode());
        assertEquals("UNASSIGNED", acceptedOrder.getDeliveryStatus());
        assertNull(acceptedOrder.getAssignedPartnerId());
        assertTrue(acceptedOrder.getRejectedPartnerIds().contains("dp-b"));

        List<Map<String, Object>> adminAlerts = (List<Map<String, Object>>) adminController.getNotifications().getBody();
        assertTrue(adminAlerts.stream().anyMatch(n ->
                "URGENT".equals(n.get("priority"))
                        && String.valueOf(n.get("title")).contains("Manual Assignment Required: #ORD-1001")
        ));

        // Admin manually assigns back to Partner A -> offer created & stale exhaustion alert resolved
        assertEquals(HttpStatus.OK, adminController.assignDeliveryPartner(adminAuth, "ord-1", Map.of("partnerId", "dp-a")).getStatusCode());
        assertEquals("dp-a", acceptedOrder.getAssignedPartnerId());
        assertEquals("ASSIGNMENT_PENDING", acceptedOrder.getDeliveryStatus());
        assertTrue(acceptedOrder.getIssueReports().stream().allMatch(Order.OrderIssue::isResolved));

        List<Map<String, Object>> adminAlertsAfter = (List<Map<String, Object>>) adminController.getNotifications().getBody();
        assertFalse(adminAlertsAfter.stream().anyMatch(n ->
                String.valueOf(n.get("title")).contains("Manual Assignment Required: #ORD-1001")
        ));
    }
}
