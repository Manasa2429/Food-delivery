package com.foodiego.backend.services;

import com.foodiego.backend.models.Order;
import com.foodiego.backend.models.SupportTicket;
import com.foodiego.backend.models.User;
import com.foodiego.backend.repository.OrderRepository;
import com.foodiego.backend.repository.SupportTicketRepository;
import com.foodiego.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Random;

@Service
public class SupportTicketService {

    @Autowired
    private SupportTicketRepository supportTicketRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private OrderRepository orderRepository;

    private final Random random = new Random();

    public SupportTicket createTicket(String customerEmail, SupportTicket req) {
        User user = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + customerEmail));

        String orderNum = null;
        if (req.getOrderId() != null && !req.getOrderId().isBlank()) {
            Order order = orderRepository.findById(req.getOrderId()).orElse(null);
            if (order != null) {
                orderNum = order.getOrderNumber();
            }
        }

        String ticketNumber = "TKT-" + (10000 + random.nextInt(90000));

        SupportTicket ticket = SupportTicket.builder()
                .ticketNumber(ticketNumber)
                .customerId(user.getId())
                .customerName(user.getName())
                .customerEmail(user.getEmail())
                .orderId(req.getOrderId())
                .orderNumber(orderNum != null ? orderNum : req.getOrderNumber())
                .category(req.getCategory() != null ? req.getCategory() : "GENERAL")
                .subject(req.getSubject())
                .description(req.getDescription())
                .status("OPEN")
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();

        return supportTicketRepository.save(ticket);
    }

    public List<SupportTicket> getMyTickets(String customerEmail) {
        User user = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + customerEmail));
        return supportTicketRepository.findByCustomerIdOrderByCreatedAtDesc(user.getId());
    }
}
