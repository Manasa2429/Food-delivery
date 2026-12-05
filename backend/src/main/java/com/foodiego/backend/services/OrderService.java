package com.foodiego.backend.services;

import com.foodiego.backend.dto.request.CreateOrderRequest;
import com.foodiego.backend.models.*;
import com.foodiego.backend.repository.DeliveryPartnerRepository;
import com.foodiego.backend.repository.MenuItemRepository;
import com.foodiego.backend.repository.OrderRepository;
import com.foodiego.backend.repository.RestaurantRepository;
import com.foodiego.backend.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.UUID;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private DeliveryPartnerRepository deliveryPartnerRepository;

    private final Random random = new Random();

    @PostConstruct
    public void selfHealLegacyOrders() {
        try {
            List<DeliveryPartner> partners = deliveryPartnerRepository.findAll();
            if (partners.isEmpty()) return;
            DeliveryPartner realPartner = partners.stream()
                    .filter(p -> "VERIFIED".equalsIgnoreCase(p.getDocumentStatus()) || "APPROVED".equalsIgnoreCase(p.getDocumentStatus()) || Boolean.TRUE.equals(p.getIsActive()))
                    .findFirst()
                    .orElse(partners.get(0));

            List<Order> legacyOrders = orderRepository.findAll().stream()
                    .filter(o -> "dp-101".equals(o.getDeliveryPartnerId()) || "Ramesh Kumar".equalsIgnoreCase(o.getDeliveryPartnerName()))
                    .toList();

            for (Order o : legacyOrders) {
                o.setDeliveryPartnerId(realPartner.getId());
                o.setDeliveryPartnerName(realPartner.getName());
                o.setDeliveryPartnerPhone(realPartner.getPhone());
                String vModel = realPartner.getVehicleModel() != null && !realPartner.getVehicleModel().isBlank()
                        ? realPartner.getVehicleModel()
                        : (realPartner.getVehicleType() != null ? realPartner.getVehicleType() : "Two Wheeler");
                String vPlate = realPartner.getVehicleNumber() != null && !realPartner.getVehicleNumber().isBlank()
                        ? " (" + realPartner.getVehicleNumber() + ")"
                        : "";
                o.setDeliveryPartnerVehicle(vModel + vPlate);
                o.setDeliveryPartnerRating(realPartner.getRating() != null && realPartner.getRating() > 0 ? realPartner.getRating() : 4.8);
                o.setDeliveryPartnerLatitude(realPartner.getCurrentLatitude() != null ? realPartner.getCurrentLatitude() : (o.getRestaurantLatitude() != null ? o.getRestaurantLatitude() + 0.0025 : 12.9741));
                o.setDeliveryPartnerLongitude(realPartner.getCurrentLongitude() != null ? realPartner.getCurrentLongitude() : (o.getRestaurantLongitude() != null ? o.getRestaurantLongitude() + 0.0035 : 77.5981));
                o.setUpdatedAt(Instant.now());
                orderRepository.save(o);
            }
        } catch (Exception ignored) {
        }
    }

    public Order createOrder(String customerEmail, CreateOrderRequest request) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new IllegalArgumentException("Customer not found with email: " + customerEmail));

        Restaurant restaurant = restaurantRepository.findById(request.getRestaurantId())
                .orElseGet(() -> restaurantRepository.findBySlug(request.getRestaurantId())
                        .orElseThrow(() -> new IllegalArgumentException("Restaurant not found with id: " + request.getRestaurantId())));

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new IllegalArgumentException("Order must contain at least one item");
        }

        List<Order.OrderItem> orderItems = new ArrayList<>();
        double itemTotal = 0.0;

        for (CreateOrderRequest.OrderItemRequest itemReq : request.getItems()) {
            MenuItem menuItem = menuItemRepository.findById(itemReq.getItemId())
                    .orElseGet(() -> {
                        // 1. Self-healing fallback: match by restaurantId and name if ID was re-seeded or changed
                        if (itemReq.getName() != null && !itemReq.getName().isBlank()) {
                            return menuItemRepository.findByRestaurantIdAndNameIgnoreCase(restaurant.getId(), itemReq.getName().trim())
                                    .orElse(null);
                        }
                        return null;
                    });

            if (menuItem == null) {
                // 2. Secondary fallback: check all menu items of this restaurant for matching ID or Name
                List<MenuItem> restItems = menuItemRepository.findByRestaurantId(restaurant.getId());
                for (MenuItem mi : restItems) {
                    boolean idMatch = mi.getId() != null && mi.getId().equalsIgnoreCase(itemReq.getItemId());
                    boolean nameMatch = itemReq.getName() != null && !itemReq.getName().isBlank() &&
                            mi.getName() != null && mi.getName().trim().equalsIgnoreCase(itemReq.getName().trim());
                    if (idMatch || nameMatch) {
                        menuItem = mi;
                        break;
                    }
                }
            }

            if (menuItem == null) {
                String displayName = (itemReq.getName() != null && !itemReq.getName().isBlank())
                        ? "'" + itemReq.getName() + "'"
                        : itemReq.getItemId();
                throw new IllegalArgumentException("Menu item not found: " + displayName + ". Please clear or refresh your cart.");
            }

            boolean belongsToRestaurant = menuItem.getRestaurantId() != null &&
                    (menuItem.getRestaurantId().equals(restaurant.getId()) ||
                     (restaurant.getSlug() != null && menuItem.getRestaurantId().equals(restaurant.getSlug())));

            if (!belongsToRestaurant) {
                throw new IllegalArgumentException("Item '" + menuItem.getName() + "' does not belong to " + restaurant.getName());
            }

            int qty = (itemReq.getQuantity() != null && itemReq.getQuantity() > 0) ? itemReq.getQuantity() : 1;
            double price = menuItem.getPrice() != null ? menuItem.getPrice() : 0.0;
            double lineSubtotal = Math.round(price * qty * 100.0) / 100.0;
            itemTotal += lineSubtotal;

            orderItems.add(Order.OrderItem.builder()
                    .itemId(menuItem.getId())
                    .name(menuItem.getName())
                    .price(price)
                    .quantity(qty)
                    .specialInstructions(itemReq.getSpecialInstructions())
                    .isVeg(menuItem.isVeg())
                    .subtotal(lineSubtotal)
                    .build());
        }

        itemTotal = Math.round(itemTotal * 100.0) / 100.0;

        // Calculate 5% GST
        double tax = Math.round(itemTotal * 0.05 * 100.0) / 100.0;

        // Delivery fee (free if item total > 500, else restaurant's fee or 40.0 standard)
        double deliveryFee = (itemTotal >= 500.0) ? 0.0 : (restaurant.getDeliveryFee() != null ? restaurant.getDeliveryFee() : 40.0);

        // Coupon calculation
        double discount = 0.0;
        String coupon = request.getCouponCode() != null ? request.getCouponCode().trim().toUpperCase() : null;

        if ("WELCOME50".equalsIgnoreCase(coupon)) {
            discount = Math.min(Math.round(itemTotal * 0.5 * 100.0) / 100.0, 100.0);
        } else if ("FOODIE20".equalsIgnoreCase(coupon)) {
            discount = Math.min(Math.round(itemTotal * 0.2 * 100.0) / 100.0, 150.0);
        } else if ("BENGALURU100".equalsIgnoreCase(coupon)) {
            if (itemTotal >= 399.0) {
                discount = 100.0;
            } else {
                coupon = null; // Minimum threshold not met
            }
        } else {
            coupon = null;
        }

        double finalAmount = Math.max(0.0, Math.round((itemTotal + tax + deliveryFee - discount) * 100.0) / 100.0);

        Order.PricingSummary pricing = Order.PricingSummary.builder()
                .itemTotal(itemTotal)
                .tax(tax)
                .deliveryFee(deliveryFee)
                .discount(discount)
                .couponCode(coupon)
                .finalAmount(finalAmount)
                .build();

        String orderNumber = "ORD-" + Instant.now().getEpochSecond() % 100000 + "-" + (1000 + random.nextInt(9000));
        String transactionId = "TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        PaymentStatus paymentStatus = (request.getPaymentMethod() == PaymentMethod.CASH_ON_DELIVERY)
                ? PaymentStatus.PENDING
                : PaymentStatus.COMPLETED;

        double restLat = restaurant.getLatitude() != null ? restaurant.getLatitude() : 12.9716;
        double restLng = restaurant.getLongitude() != null ? restaurant.getLongitude() : 77.5946;

        int estDeliveryMinutes = restaurant.getDeliveryTimeMin() != null && restaurant.getDeliveryTimeMin() > 0
                ? restaurant.getDeliveryTimeMin()
                : 30;

        Order order = Order.builder()
                .orderNumber(orderNumber)
                .customerId(customer.getId())
                .customerName(customer.getName())
                .customerEmail(customer.getEmail())
                .customerPhone(customer.getPhone())
                .restaurantId(restaurant.getId())
                .restaurantName(restaurant.getName())
                .restaurantAddress(restaurant.getAddress() != null ? restaurant.getAddress() : "Bengaluru")
                .restaurantLatitude(restLat)
                .restaurantLongitude(restLng)
                .deliveryPartnerId(null)
                .deliveryPartnerName(null)
                .deliveryPartnerPhone(null)
                .deliveryPartnerVehicle(null)
                .deliveryPartnerRating(null)
                .deliveryPartnerLatitude(null)
                .deliveryPartnerLongitude(null)
                .assignedPartnerId(null)
                .assignmentExpiresAt(null)
                .rejectedPartnerIds(new ArrayList<>())
                .deliveryStatus("UNASSIGNED")
                .estimatedDeliveryTimeMinutes(estDeliveryMinutes)
                .deliveryOtp(String.format("%04d", 1000 + random.nextInt(9000)))
                .items(orderItems)
                .deliveryAddress(request.getDeliveryAddress())
                .pricing(pricing)
                .paymentMethod(request.getPaymentMethod())
                .paymentStatus(paymentStatus)
                .orderStatus(OrderStatus.ORDER_PLACED)
                .transactionId(transactionId)
                .specialInstructions(request.getSpecialInstructions())
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();

        return orderRepository.save(order);
    }

    public List<Order> getMyOrders(String customerEmail) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new IllegalArgumentException("Customer not found: " + customerEmail));
        return orderRepository.findByCustomerIdOrderByCreatedAtDesc(customer.getId());
    }

    public Order getOrderById(String customerEmail, String orderId) {
        User user = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + customerEmail));

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderId));

        // Allow customer, restaurant owner, delivery partner, or admin to access
        boolean isCustomer = user.getId().equals(order.getCustomerId());
        boolean isOwner = order.getRestaurantId() != null && restaurantRepository.findById(order.getRestaurantId())
                .map(r -> user.getId().equals(r.getOwnerId())).orElse(false);
        boolean isRider = user.getId().equals(order.getDeliveryPartnerId());
        boolean isAdmin = user.getRole() == Role.ROLE_ADMIN;

        if (!isCustomer && !isOwner && !isRider && !isAdmin) {
            throw new org.springframework.security.access.AccessDeniedException("Unauthorized to view this order");
        }

        return order;
    }

    public Order cancelOrder(String customerEmail, String orderId, String reason) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new IllegalArgumentException("Customer not found: " + customerEmail));

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderId));

        if (!customer.getId().equals(order.getCustomerId())) {
            throw new org.springframework.security.access.AccessDeniedException("You can only cancel your own orders");
        }

        if (order.getOrderStatus() != OrderStatus.ORDER_PLACED) {
            throw new IllegalStateException("Order cannot be cancelled because the kitchen has already accepted or processed it. Current status: " + order.getOrderStatus());
        }

        String cancelReason = reason != null && !reason.isBlank() ? reason : "Cancelled by customer";
        order.setOrderStatus(OrderStatus.CANCELLED);
        order.setDeliveryStatus("CANCELLED");
        order.setAssignedPartnerId(null);
        order.setAssignmentExpiresAt(null);
        order.setCancellationReason(cancelReason);
        order.recordIssueOnce("CUSTOMER_CANCELLED", "ORDER_PLACED", "CUSTOMER_CANCELLED", "CUSTOMER", cancelReason);
        order.setUpdatedAt(Instant.now());

        if (order.getPaymentStatus() == PaymentStatus.COMPLETED) {
            order.setPaymentStatus(PaymentStatus.REFUNDED);
        }

        return orderRepository.save(order);
    }

    public Order advanceOrderStatus(String userEmail, String orderId) {
        throw new org.springframework.security.access.AccessDeniedException(
                "Manual stage skipping is disabled. Order status progresses strictly through restaurant acceptance and delivery partner pickup/delivery confirmation."
        );
    }

    public List<Map<String, Object>> getCustomerNotifications(String customerEmail) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new IllegalArgumentException("Customer not found: " + customerEmail));
        List<Order> orders = orderRepository.findByCustomerIdOrderByCreatedAtDesc(customer.getId());
        List<Map<String, Object>> notifs = new ArrayList<>();

        for (int i = 0; i < Math.min(orders.size(), 12); i++) {
            Order o = orders.get(i);
            String title = "Order Placed";
            String msg = "Your order #" + o.getOrderNumber() + " was sent to " + o.getRestaurantName() + ".";
            String type = "INFO";
            boolean read = i > 2;

            if (o.getOrderStatus() == OrderStatus.CANCELLED) {
                title = "Order Cancelled";
                msg = "Order #" + o.getOrderNumber() + " was cancelled" +
                        (o.getCancellationReason() != null && !o.getCancellationReason().isBlank()
                                ? ": " + o.getCancellationReason()
                                : ".");
                type = "WARNING";
                read = false;
            } else if (o.getOrderStatus() == OrderStatus.DELIVERED) {
                title = "Order Delivered";
                msg = "Order #" + o.getOrderNumber() + " from " + o.getRestaurantName() + " has been delivered!";
                type = "SUCCESS";
            } else if (o.getOrderStatus() == OrderStatus.OUT_FOR_DELIVERY) {
                title = "Out for Delivery";
                msg = (o.getDeliveryPartnerName() != null ? o.getDeliveryPartnerName() : "Your delivery partner")
                        + " picked up order #" + o.getOrderNumber() + " and is on the way. OTP: " + o.getDeliveryOtp();
                type = "SUCCESS";
                read = false;
            } else if (o.getOrderStatus() == OrderStatus.RESTAURANT_ACCEPTED) {
                title = "Restaurant Accepted Order";
                msg = o.getRestaurantName() + " accepted order #" + o.getOrderNumber() + " and is preparing your food.";
                type = "INFO";
                read = false;
            }

            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", "cust-order-" + o.getId() + "-" + o.getOrderStatus());
            item.put("orderId", o.getId());
            item.put("title", title);
            item.put("message", msg);
            item.put("type", type);
            item.put("time", o.getUpdatedAt() != null ? o.getUpdatedAt().toString() : (o.getCreatedAt() != null ? o.getCreatedAt().toString() : "Recent"));
            item.put("read", read);
            notifs.add(item);

            if (o.getIssueReports() != null && !o.getIssueReports().isEmpty()) {
                for (Order.OrderIssue issue : o.getIssueReports()) {
                    if (!"CUSTOMER_CANCELLED".equalsIgnoreCase(issue.getType()) && !"RESTAURANT_REJECTED".equalsIgnoreCase(issue.getType())) {
                        Map<String, Object> issueItem = new LinkedHashMap<>();
                        issueItem.put("id", "cust-issue-" + o.getId() + "-" + issue.getEventKey());
                        issueItem.put("orderId", o.getId());
                        issueItem.put("title", "Delivery Update for #" + o.getOrderNumber());
                        issueItem.put("message", issue.getMessage());
                        issueItem.put("type", "WARNING");
                        issueItem.put("time", issue.getReportedAt() != null ? issue.getReportedAt().toString() : "Recent");
                        issueItem.put("read", false);
                        notifs.add(issueItem);
                    }
                }
            }
        }

        return notifs;
    }

    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return 6371 * c; // Distance in kilometers
    }
}
