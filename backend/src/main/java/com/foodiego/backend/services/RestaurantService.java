package com.foodiego.backend.services;

import com.foodiego.backend.dto.response.RestaurantDetailResponse;
import com.foodiego.backend.dto.response.RestaurantResponse;
import com.foodiego.backend.models.MenuItem;
import com.foodiego.backend.models.Restaurant;
import com.foodiego.backend.repository.MenuItemRepository;
import com.foodiego.backend.repository.RestaurantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class RestaurantService {

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    public List<RestaurantResponse> getRestaurants(
            String search,
            String cuisine,
            Boolean vegOnly,
            Double minRating,
            Double lat,
            Double lng,
            String sortBy) {

        List<Restaurant> all = restaurantRepository.findAll();
        List<MenuItem> allMenuItems = menuItemRepository.findAll();

        // Deduplicate restaurants by name to guarantee strictly unique restaurant cards
        Map<String, Restaurant> uniqueByName = new LinkedHashMap<>();
        for (Restaurant r : all) {
            String key = r.getName() != null ? r.getName().trim().toLowerCase() : r.getId();
            if (!uniqueByName.containsKey(key) || (r.getRating() != null && r.getRating() > (uniqueByName.get(key).getRating() != null ? uniqueByName.get(key).getRating() : 0.0))) {
                uniqueByName.put(key, r);
            }
        }

        // Group menu categories by restaurant ID
        final Map<String, List<String>> menuCategoriesByRestId = allMenuItems.stream()
                .filter(m -> m.getRestaurantId() != null && m.getCategory() != null && !m.getCategory().isBlank())
                .collect(Collectors.groupingBy(
                        MenuItem::getRestaurantId,
                        Collectors.mapping(
                                MenuItem::getCategory,
                                Collectors.collectingAndThen(Collectors.toCollection(LinkedHashSet::new), ArrayList::new)
                        )
                ));

        // 1. Food Item Search Lookup (Requirement 11)
        final Map<String, MenuItem> matchingItemsByRestaurant = new HashMap<>();
        if (search != null && !search.trim().isEmpty()) {
            String searchTrim = search.trim().toLowerCase();
            for (MenuItem item : allMenuItems) {
                if (item.getName() != null && item.getName().toLowerCase().contains(searchTrim) && item.getRestaurantId() != null) {
                    matchingItemsByRestaurant.putIfAbsent(item.getRestaurantId(), item);
                }
            }
        }

        return uniqueByName.values().stream()
                .filter(r -> {
                    if (search != null && !search.trim().isEmpty()) {
                        String query = search.trim().toLowerCase();
                        boolean itemMatch = matchingItemsByRestaurant.containsKey(r.getId());
                        boolean nameMatch = r.getName() != null && r.getName().toLowerCase().contains(query);
                        boolean cuisineMatch = r.getCuisineTypes() != null && r.getCuisineTypes().stream().anyMatch(c -> c.toLowerCase().contains(query));
                        if (!itemMatch && !nameMatch && !cuisineMatch) return false;
                    }

                    if (cuisine != null && !cuisine.trim().isEmpty() && !cuisine.equalsIgnoreCase("All")) {
                        String target = cuisine.trim().toLowerCase();
                        List<String> restCats = menuCategoriesByRestId.getOrDefault(r.getId(), Collections.emptyList());
                        boolean itemCatMatch = restCats.stream().anyMatch(cat -> {
                            String catLower = cat.toLowerCase().trim();
                            return catLower.equals(target) || catLower.contains(target) || target.contains(catLower);
                        });
                        if (!itemCatMatch) {
                            boolean cuisineMatch = r.getCuisineTypes() != null && r.getCuisineTypes().stream().anyMatch(c -> {
                                String cLower = c.toLowerCase().trim();
                                return cLower.equals(target) || cLower.contains(target) || target.contains(cLower);
                            });
                            if (!cuisineMatch) return false;
                        }
                    }

                    if (vegOnly != null && vegOnly && !r.isVegOnly()) {
                        return false;
                    }

                    if (minRating != null && r.getRating() != null && r.getRating() < minRating) {
                        return false;
                    }

                    // Only approved and active restaurants are integrated into the customer app
                    if (!r.isActive() || (r.getApprovalStatus() != null && r.getApprovalStatus() != com.foodiego.backend.models.ApprovalStatus.APPROVED)) {
                        return false;
                    }

                    return true;
                })
                .map(r -> {
                    RestaurantResponse resp = RestaurantResponse.fromEntity(r, lat, lng);
                    resp.setMenuCategories(menuCategoriesByRestId.getOrDefault(r.getId(), Collections.emptyList()));
                    // If matched by food item, display matching menu item's image on the restaurant card
                    if (matchingItemsByRestaurant.containsKey(r.getId())) {
                        MenuItem matchedItem = matchingItemsByRestaurant.get(r.getId());
                        resp.setMatchedItemName(matchedItem.getName());
                        if (matchedItem.getImageUrl() != null && !matchedItem.getImageUrl().isBlank()) {
                            resp.setMatchedItemImage(matchedItem.getImageUrl());
                            resp.setBannerImageUrl(matchedItem.getImageUrl());
                        }
                    }
                    return resp;
                })
                .sorted((a, b) -> {
                    // Open restaurants always prioritized first
                    if (a.isOpen() != b.isOpen()) {
                        return a.isOpen() ? -1 : 1;
                    }

                    if ("rating".equalsIgnoreCase(sortBy)) {
                        return Double.compare(b.getRating() != null ? b.getRating() : 0.0, a.getRating() != null ? a.getRating() : 0.0);
                    } else if ("deliveryTime".equalsIgnoreCase(sortBy)) {
                        return Integer.compare(a.getDeliveryTimeMin() != null ? a.getDeliveryTimeMin() : 99, b.getDeliveryTimeMin() != null ? b.getDeliveryTimeMin() : 99);
                    } else if ("distance".equalsIgnoreCase(sortBy) && a.getDistanceKm() != null && b.getDistanceKm() != null) {
                        return Double.compare(a.getDistanceKm(), b.getDistanceKm());
                    } else if ("costAsc".equalsIgnoreCase(sortBy)) {
                        return Double.compare(a.getPriceForTwo() != null ? a.getPriceForTwo() : 0.0, b.getPriceForTwo() != null ? b.getPriceForTwo() : 0.0);
                    }
                    // Default: Rating desc
                    return Double.compare(b.getRating() != null ? b.getRating() : 0.0, a.getRating() != null ? a.getRating() : 0.0);
                })
                .collect(Collectors.toList());
    }

    public RestaurantDetailResponse getRestaurantDetail(String id, Double lat, Double lng) {
        Restaurant restaurant = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found with ID: " + id));

        List<MenuItem> items = menuItemRepository.findByRestaurantId(id);

        Map<String, List<MenuItem>> categorized = items.stream()
                .filter(item -> item != null)
                .collect(Collectors.groupingBy(
                        item -> item.getCategory() != null ? item.getCategory() : "Recommended",
                        LinkedHashMap::new,
                        Collectors.toList()
                ));

        // If there are no menu food items in that category, remove that category
        categorized.entrySet().removeIf(entry -> entry.getValue() == null || entry.getValue().isEmpty());

        RestaurantResponse restResp = RestaurantResponse.fromEntity(restaurant, lat, lng);
        restResp.setMenuCategories(new ArrayList<>(categorized.keySet()));

        return RestaurantDetailResponse.builder()
                .restaurant(restResp)
                .categorizedMenu(categorized)
                .allMenuItems(items)
                .build();
    }

    public Restaurant createRestaurant(Restaurant restaurant) {
        return restaurantRepository.save(restaurant);
    }

    public MenuItem addMenuItem(MenuItem item) {
        return menuItemRepository.save(item);
    }
}
