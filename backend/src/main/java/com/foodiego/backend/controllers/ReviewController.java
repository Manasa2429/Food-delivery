package com.foodiego.backend.controllers;

import com.foodiego.backend.models.Review;
import com.foodiego.backend.services.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    @Autowired
    private ReviewService reviewService;

    @PostMapping
    public ResponseEntity<?> createReview(
            Authentication authentication,
            @RequestBody Review reviewRequest) {
        try {
            Review created = reviewService.createReview(authentication.getName(), reviewRequest);
            return ResponseEntity.ok(created);
        } catch (IllegalStateException ex) {
            return ResponseEntity.status(409).body(Map.of("message", ex.getMessage()));
        }
    }

    @GetMapping("/restaurant/{restaurantId}")
    public ResponseEntity<List<Review>> getRestaurantReviews(@PathVariable String restaurantId) {
        List<Review> list = reviewService.getRestaurantReviews(restaurantId);
        return ResponseEntity.ok(list);
    }

    @PostMapping("/{reviewId}/report")
    public ResponseEntity<Review> reportReview(
            @PathVariable String reviewId,
            @RequestBody(required = false) Map<String, String> body) {
        String reason = (body != null && body.containsKey("reason")) ? body.get("reason") : "Reported inappropriate";
        Review reported = reviewService.reportReview(reviewId, reason);
        return ResponseEntity.ok(reported);
    }
}
