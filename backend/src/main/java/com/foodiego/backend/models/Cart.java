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
@Document(collection = "carts")
public class Cart {

    @Id
    private String id;

    @Indexed(unique = true)
    private String userId;

    private String restaurantId;
    private String restaurantName;
    private String restaurantAddress;
    private Double restaurantDeliveryFee;

    @Builder.Default
    private List<CartItem> items = new ArrayList<>();

    private PricingSummary pricing;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CartItem {
        private String itemId;
        private String name;
        private Double price;
        private Integer quantity;
        private Boolean isVeg;
        private String imageUrl;
        private String specialInstructions;

        @Builder.Default
        private List<String> customizations = new ArrayList<>();

        private Double subtotal;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PricingSummary {
        private Double itemTotal;
        private Double tax;
        private Double deliveryFee;
        private Double discount;
        private Double finalAmount;
        private Integer totalItemCount;
    }
}
