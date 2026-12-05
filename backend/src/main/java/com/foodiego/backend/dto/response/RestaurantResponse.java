package com.foodiego.backend.dto.response;

import com.foodiego.backend.models.Restaurant;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RestaurantResponse {
    private String id;
    private String name;
    private String description;
    private List<String> cuisineTypes;
    private List<String> menuCategories;
    private Double rating;
    private Integer reviewCount;
    private Integer deliveryTimeMin;
    private Double deliveryFee;
    private Double priceForTwo;
    private boolean isVegOnly;

    @com.fasterxml.jackson.annotation.JsonProperty("isOpen")
    private boolean isOpen;

    @com.fasterxml.jackson.annotation.JsonProperty("open")
    public boolean isStoreOpen() {
        return isOpen;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("isOpen")
    public boolean isOpen() {
        return isOpen;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("open")
    public void setOpen(boolean open) {
        this.isOpen = open;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("isOpen")
    public void setIsOpen(boolean isOpen) {
        this.isOpen = isOpen;
    }

    private String address;
    private String city;
    private Double latitude;
    private Double longitude;
    private Double deliveryRadiusKm;
    private String bannerImageUrl;
    private String logoUrl;

    // Food item search match fields
    private String matchedItemName;
    private String matchedItemImage;

    // Computed fields based on customer location
    private Double distanceKm;
    private boolean isDeliverable;

    public static RestaurantResponse fromEntity(Restaurant r, Double customerLat, Double customerLng) {
        Double dist = null;
        boolean deliverable = true;

        if (customerLat != null && customerLng != null && r.getLatitude() != null && r.getLongitude() != null) {
            dist = calculateDistanceKm(customerLat, customerLng, r.getLatitude(), r.getLongitude());
            // If coordinates are outside Bengaluru (> 60km), measure relative to central Bengaluru
            if (dist > 60.0) {
                dist = calculateDistanceKm(12.9716, 77.5946, r.getLatitude(), r.getLongitude());
            }
            deliverable = true;
        } else if (r.getLatitude() != null && r.getLongitude() != null) {
            // Default distance relative to central Bengaluru
            dist = calculateDistanceKm(12.9716, 77.5946, r.getLatitude(), r.getLongitude());
            deliverable = true;
        }

        return RestaurantResponse.builder()
                .id(r.getId())
                .name(r.getName())
                .description(r.getDescription())
                .cuisineTypes(r.getCuisineTypes())
                .rating(r.getRating())
                .reviewCount(r.getReviewCount())
                .deliveryTimeMin(r.getDeliveryTimeMin())
                .deliveryFee(r.getDeliveryFee())
                .priceForTwo(r.getPriceForTwo())
                .isVegOnly(r.isVegOnly())
                .isOpen(r.isOpen())
                .address(r.getAddress())
                .city(r.getCity())
                .latitude(r.getLatitude())
                .longitude(r.getLongitude())
                .deliveryRadiusKm(r.getDeliveryRadiusKm())
                .bannerImageUrl(r.getBannerImageUrl())
                .logoUrl(r.getLogoUrl())
                .distanceKm(dist)
                .isDeliverable(deliverable)
                .build();
    }

    private static double calculateDistanceKm(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371; // Earth radius in km
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return Math.round((R * c) * 10.0) / 10.0;
    }
}
