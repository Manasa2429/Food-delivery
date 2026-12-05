package com.foodiego.backend.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AddToCartRequest {

    private String restaurantId;
    private String restaurantName;
    private String restaurantAddress;
    private Double restaurantDeliveryFee;

    @NotNull(message = "Item ID is required")
    private String itemId;

    private String name;
    private Double price;
    private Boolean isVeg;
    private String imageUrl;

    @Builder.Default
    private Integer quantity = 1;

    private String specialInstructions;

    @Builder.Default
    private List<String> customizations = new ArrayList<>();
}
