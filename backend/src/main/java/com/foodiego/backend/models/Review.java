package com.foodiego.backend.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "reviews")
public class Review {

    @Id
    private String id;

    @Indexed
    private String restaurantId;
    private String restaurantName;

    private String orderId;

    @Indexed
    private String deliveryPartnerId;
    private String deliveryPartnerName;

    @Indexed
    private String customerId;
    private String customerName;

    private Integer rating; // Overall restaurant rating 1-5

    private String comment;

    @Builder.Default
    private List<String> foodPhotos = new ArrayList<>();

    @Builder.Default
    private Map<String, Integer> itemRatings = new HashMap<>(); // itemId -> rating

    private Integer deliveryRating; // 1-5

    private boolean reported;
    private String reportReason;

    // Restaurant Partner Response
    private String ownerResponse;
    private Instant ownerResponseAt;

    @CreatedDate
    @Builder.Default
    private Instant createdAt = Instant.now();
}
