package com.foodiego.backend.repository;

import com.foodiego.backend.models.MenuItem;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MenuItemRepository extends MongoRepository<MenuItem, String> {
    List<MenuItem> findByRestaurantId(String restaurantId);
    List<MenuItem> findByRestaurantIdAndIsAvailableTrue(String restaurantId);
    List<MenuItem> findByRestaurantIdAndCategory(String restaurantId, String category);
    List<MenuItem> findByNameContainingIgnoreCase(String query);
    Optional<MenuItem> findByRestaurantIdAndNameIgnoreCase(String restaurantId, String name);

    @Query("{ 'source.externalId': ?0 }")
    Optional<MenuItem> findBySourceExternalId(String externalId);
}
