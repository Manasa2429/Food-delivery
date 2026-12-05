package com.foodiego.backend.repository;

import com.foodiego.backend.models.DeliveryPartner;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DeliveryPartnerRepository extends MongoRepository<DeliveryPartner, String> {
    Optional<DeliveryPartner> findByUserId(String userId);
    Optional<DeliveryPartner> findByEmail(String email);
}
