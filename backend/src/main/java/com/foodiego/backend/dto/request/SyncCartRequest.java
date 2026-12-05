package com.foodiego.backend.dto.request;

import com.foodiego.backend.models.Cart;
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
public class SyncCartRequest {

    private String restaurantId;
    private String restaurantName;
    private String restaurantAddress;
    private Double restaurantDeliveryFee;

    @Builder.Default
    private List<Cart.CartItem> items = new ArrayList<>();
}
