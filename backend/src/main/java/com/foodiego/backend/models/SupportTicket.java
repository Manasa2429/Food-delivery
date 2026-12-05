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

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "support_tickets")
public class SupportTicket {

    @Id
    private String id;

    @Indexed(unique = true)
    private String ticketNumber; // e.g. TKT-8921

    @Indexed
    private String customerId;
    private String customerName;
    private String customerEmail;

    private String orderId;
    private String orderNumber;

    private String category; // DELIVERY_DELAYED, FOOD_QUALITY, WRONG_ITEM, PAYMENT_REFUND, OTHER
    private String subject;
    private String description;

    @Builder.Default
    private String status = "OPEN"; // OPEN, INVESTIGATING, RESOLVED

    private String resolutionNote;

    @CreatedDate
    @Builder.Default
    private Instant createdAt = Instant.now();

    @LastModifiedDate
    @Builder.Default
    private Instant updatedAt = Instant.now();
}
