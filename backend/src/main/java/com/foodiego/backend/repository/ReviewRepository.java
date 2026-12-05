package com.foodiego.backend.repository;

import com.foodiego.backend.models.Review;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends MongoRepository<Review, String> {
    List<Review> findByRestaurantIdOrderByCreatedAtDesc(String restaurantId);
    List<Review> findByCustomerIdOrderByCreatedAtDesc(String customerId);
    List<Review> findByOrderIdIn(List<String> orderIds);
    List<Review> findByDeliveryPartnerId(String deliveryPartnerId);
}
