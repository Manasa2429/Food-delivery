package com.foodiego.backend.repository;

import com.foodiego.backend.models.ApprovalStatus;
import com.foodiego.backend.models.Restaurant;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RestaurantRepository extends MongoRepository<Restaurant, String> {
    Optional<Restaurant> findByOwnerId(String ownerId);
    List<Restaurant> findByIsOpenTrue();
    List<Restaurant> findByCityIgnoreCase(String city);
    List<Restaurant> findByNameContainingIgnoreCase(String name);
    
    @Query("{ 'source.externalId': ?0 }")
    Optional<Restaurant> findBySourceExternalId(String externalId);

    List<Restaurant> findByApprovalStatus(ApprovalStatus approvalStatus);

    Optional<Restaurant> findBySlug(String slug);
}
