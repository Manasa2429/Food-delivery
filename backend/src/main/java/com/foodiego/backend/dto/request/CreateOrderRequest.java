package com.foodiego.backend.dto.request;

import com.foodiego.backend.models.Address;
import com.foodiego.backend.models.PaymentMethod;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class CreateOrderRequest {

    @NotNull(message = "Restaurant ID is required")
    private String restaurantId;

    @NotEmpty(message = "Order must contain at least one item")
    private List<OrderItemRequest> items;

    @NotNull(message = "Delivery address is required")
    private Address deliveryAddress;

    @NotNull(message = "Payment method is required")
    private PaymentMethod paymentMethod;

    private String couponCode;

    private String specialInstructions;

    @Data
    public static class OrderItemRequest {
        @NotNull(message = "Item ID is required")
        private String itemId;

        private String name;

        @NotNull(message = "Quantity is required")
        private Integer quantity;

        private String specialInstructions;
    }
}
