package com.foodiego.backend.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "menu_items")
public class MenuItem {

    @Id
    private String id;

    private String restaurantId;

    private String branchId;

    private String name;

    private String itemName;

    private String description;

    private Double price;

    @Builder.Default
    private String currency = "INR";

    @Builder.Default
    private String foodType = "UNKNOWN"; // VEG, NON_VEG, UNKNOWN

    private String category; // e.g. Starters, Main Course, Pizzas, Burgers, Desserts, Beverages

    private String imageUrl;

    private String imageSource;

    private String imageLicense;

    @Builder.Default
    private ImageStatus imageStatus = ImageStatus.VERIFIED;

    private boolean isVeg;

    @com.fasterxml.jackson.annotation.JsonProperty("isAvailable")
    @Builder.Default
    private boolean isAvailable = true;

    @com.fasterxml.jackson.annotation.JsonProperty("isAvailable")
    public boolean isAvailable() {
        return isAvailable;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("isAvailable")
    public void setAvailable(boolean isAvailable) {
        this.isAvailable = isAvailable;
    }

    public void setIsAvailable(boolean isAvailable) {
        this.isAvailable = isAvailable;
    }

    @Builder.Default
    private boolean isImported = false;

    private ItemSource source;

    private Double rating;

    @Builder.Default
    private Integer reviewCount = 0;

    // Optional customizations like sizes or add-ons
    @Builder.Default
    private List<CustomizationOption> customizations = new ArrayList<>();

    public String getItemName() {
        return itemName != null && !itemName.isEmpty() ? itemName : name;
    }

    public void setItemName(String itemName) {
        this.itemName = itemName;
        if (this.name == null || this.name.isEmpty()) {
            this.name = itemName;
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ItemSource {
        private String provider; // "IndiaRestros"
        private String externalId;
        private String sourceUrl;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CustomizationOption {
        private String name; // e.g. "Extra Cheese", "Large Size", "Gluten-Free Base"
        private Double additionalPrice;
    }
}
