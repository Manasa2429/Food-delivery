package com.foodiego.backend.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "importLogs")
public class ImportLog {

    @Id
    private String id;

    private String provider; // "IndiaRestros"
    private int totalDiscovered;
    private int eligibleRestaurants;
    private int importedRestaurants;
    private int importedMenuItems;
    private int uniqueImagesCount;
    private int missingImagesCount;
    private int duplicateConflictsCount;
    private int incompleteAddressesCount;
    private int missingPricesCount;

    @Builder.Default
    private List<RestaurantSummary> restaurantSummaries = new ArrayList<>();

    @Builder.Default
    private List<String> errors = new ArrayList<>();

    @CreatedDate
    private Instant createdAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RestaurantSummary {
        private String restaurantId;
        private String name;
        private String locality;
        private int menuItemsCount;
        private int verifiedImagesCount;
        private int missingImagesCount;
    }
}
