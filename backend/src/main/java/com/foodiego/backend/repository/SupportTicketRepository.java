package com.foodiego.backend.repository;

import com.foodiego.backend.models.SupportTicket;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SupportTicketRepository extends MongoRepository<SupportTicket, String> {
    List<SupportTicket> findByCustomerIdOrderByCreatedAtDesc(String customerId);
    List<SupportTicket> findAllByOrderByCreatedAtDesc();
}
