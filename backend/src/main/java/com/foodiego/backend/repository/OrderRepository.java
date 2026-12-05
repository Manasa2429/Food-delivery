package com.foodiego.backend.repository;

import com.foodiego.backend.models.Order;
import com.foodiego.backend.models.OrderStatus;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends MongoRepository<Order, String> {
    List<Order> findByCustomerIdOrderByCreatedAtDesc(String customerId);
    List<Order> findByRestaurantIdOrderByCreatedAtDesc(String restaurantId);
    List<Order> findByDeliveryPartnerIdOrderByCreatedAtDesc(String deliveryPartnerId);
    List<Order> findByOrderStatusInOrderByCreatedAtDesc(List<OrderStatus> statuses);
    Optional<Order> findByOrderNumber(String orderNumber);
    Optional<Order> findByIdAndCustomerId(String id, String customerId);
}
