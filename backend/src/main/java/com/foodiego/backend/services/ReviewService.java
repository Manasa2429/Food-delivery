package com.foodiego.backend.services;

import com.foodiego.backend.models.DeliveryPartner;
import com.foodiego.backend.models.MenuItem;
import com.foodiego.backend.models.Order;
import com.foodiego.backend.models.Restaurant;
import com.foodiego.backend.models.Review;
import com.foodiego.backend.models.User;
import com.foodiego.backend.repository.DeliveryPartnerRepository;
import com.foodiego.backend.repository.MenuItemRepository;
import com.foodiego.backend.repository.OrderRepository;
import com.foodiego.backend.repository.RestaurantRepository;
import com.foodiego.backend.repository.ReviewRepository;
import com.foodiego.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private DeliveryPartnerRepository deliveryPartnerRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    public Review createReview(String customerEmail, Review req) {
        User user = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + customerEmail));

        Restaurant restaurant = restaurantRepository.findById(req.getRestaurantId())
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + req.getRestaurantId()));

        Optional<Order> orderOpt = req.getOrderId() != null ? orderRepository.findById(req.getOrderId()) : Optional.empty();
        if (orderOpt.isPresent()) {
            Order ord = orderOpt.get();
            if (ord.isReviewed() || !reviewRepository.findByOrderIdIn(List.of(ord.getId())).isEmpty()) {
                throw new IllegalStateException("This order has already been rated. Only one rating per completed order is allowed.");
            }
        }
        String deliveryPartnerId = req.getDeliveryPartnerId();
        String deliveryPartnerName = req.getDeliveryPartnerName();
        if (orderOpt.isPresent()) {
            Order ord = orderOpt.get();
            if (deliveryPartnerId == null || deliveryPartnerId.isBlank()) {
                deliveryPartnerId = ord.getDeliveryPartnerId();
            }
            if (deliveryPartnerName == null || deliveryPartnerName.isBlank()) {
                deliveryPartnerName = ord.getDeliveryPartnerName();
            }
        }

        Integer normalizedDeliveryRating = req.getDeliveryRating() != null
                ? Math.max(1, Math.min(5, req.getDeliveryRating()))
                : 5;

        Review review = Review.builder()
                .restaurantId(restaurant.getId())
                .restaurantName(restaurant.getName())
                .orderId(req.getOrderId())
                .deliveryPartnerId(deliveryPartnerId)
                .deliveryPartnerName(deliveryPartnerName)
                .customerId(user.getId())
                .customerName(user.getName())
                .rating(req.getRating() != null ? Math.max(1, Math.min(5, req.getRating())) : 5)
                .comment(req.getComment())
                .foodPhotos(req.getFoodPhotos() != null ? req.getFoodPhotos() : List.of())
                .itemRatings(req.getItemRatings())
                .deliveryRating(normalizedDeliveryRating)
                .createdAt(Instant.now())
                .build();

        Review saved = reviewRepository.save(review);

        // Mark order as reviewed if orderId present
        if (orderOpt.isPresent()) {
            Order order = orderOpt.get();
            order.setReviewed(true);
            orderRepository.save(order);
        }

        // Recalculate restaurant aggregate rating
        List<Review> allReviews = reviewRepository.findByRestaurantIdOrderByCreatedAtDesc(restaurant.getId());
        double avg = allReviews.stream().mapToInt(Review::getRating).average().orElse(0.0);
        double roundedAvg = Math.round(avg * 10.0) / 10.0;
        restaurant.setRating(roundedAvg);
        restaurant.setReviewCount(allReviews.size());
        restaurantRepository.save(restaurant);

        // Recalculate individual menu item ratings for this restaurant
        if (menuItemRepository != null) {
            List<MenuItem> menuItems = menuItemRepository.findByRestaurantId(restaurant.getId());
            if (menuItems != null && !menuItems.isEmpty()) {
                Map<String, List<Integer>> scoresByItemId = new HashMap<>();
                for (Review rv : allReviews) {
                    if (rv.getItemRatings() == null || rv.getItemRatings().isEmpty()) {
                        continue;
                    }
                    for (Map.Entry<String, Integer> entry : rv.getItemRatings().entrySet()) {
                        String key = entry.getKey();
                        Integer score = entry.getValue();
                        if (key == null || score == null || score <= 0) {
                            continue;
                        }
                        int clampedScore = Math.max(1, Math.min(5, score));
                        for (MenuItem mi : menuItems) {
                            boolean idMatch = mi.getId() != null && mi.getId().equals(key);
                            boolean nameMatch = mi.getName() != null && mi.getName().equalsIgnoreCase(key.trim());
                            boolean itemNameMatch = mi.getItemName() != null && mi.getItemName().equalsIgnoreCase(key.trim());
                            if (idMatch || nameMatch || itemNameMatch) {
                                scoresByItemId.computeIfAbsent(mi.getId(), k -> new ArrayList<>()).add(clampedScore);
                            }
                        }
                    }
                }
                List<MenuItem> updatedItems = new ArrayList<>();
                for (MenuItem mi : menuItems) {
                    List<Integer> scores = scoresByItemId.get(mi.getId());
                    if (scores != null && !scores.isEmpty()) {
                        double itemAvg = scores.stream().mapToInt(Integer::intValue).average().orElse(0.0);
                        mi.setRating(Math.round(itemAvg * 10.0) / 10.0);
                        mi.setReviewCount(scores.size());
                        updatedItems.add(mi);
                    }
                }
                if (!updatedItems.isEmpty()) {
                    menuItemRepository.saveAll(updatedItems);
                }
            }
        }

        // Recalculate delivery partner aggregate rating
        if (deliveryPartnerId != null && !deliveryPartnerId.isBlank()) {
            String dpKey = deliveryPartnerId;
            Optional<DeliveryPartner> dpOpt = deliveryPartnerRepository.findById(dpKey);
            if (dpOpt.isEmpty()) {
                dpOpt = deliveryPartnerRepository.findByUserId(dpKey);
            }
            dpOpt.ifPresent(dp -> {
                List<Review> dpReviews = reviewRepository.findByDeliveryPartnerId(dp.getId());
                if (dpReviews.isEmpty() && !dpKey.equals(dp.getId())) {
                    dpReviews = reviewRepository.findByDeliveryPartnerId(dpKey);
                }
                List<Integer> dpRatings = dpReviews.stream()
                        .map(Review::getDeliveryRating)
                        .filter(r -> r != null && r > 0)
                        .toList();
                if (!dpRatings.isEmpty()) {
                    double dpAvg = dpRatings.stream().mapToInt(Integer::intValue).average().orElse(0.0);
                    dp.setRating(Math.round(dpAvg * 10.0) / 10.0);
                    dp.setTotalRatingsCount(dpRatings.size());
                    dp.setUpdatedAt(Instant.now());
                    deliveryPartnerRepository.save(dp);
                }
            });
        }

        return saved;
    }

    public List<Review> getRestaurantReviews(String restaurantId) {
        return reviewRepository.findByRestaurantIdOrderByCreatedAtDesc(restaurantId);
    }

    public Review reportReview(String reviewId, String reason) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException("Review not found with id: " + reviewId));
        review.setReported(true);
        review.setReportReason(reason != null ? reason : "Flagged as inappropriate by user");
        return reviewRepository.save(review);
    }
}
