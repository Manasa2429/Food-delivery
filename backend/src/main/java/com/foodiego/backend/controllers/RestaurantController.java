package com.foodiego.backend.controllers;

import com.foodiego.backend.dto.response.RestaurantDetailResponse;
import com.foodiego.backend.dto.response.RestaurantResponse;
import com.foodiego.backend.models.ApprovalStatus;
import com.foodiego.backend.models.MenuItem;
import com.foodiego.backend.models.Restaurant;
import com.foodiego.backend.repository.MenuItemRepository;
import com.foodiego.backend.services.RestaurantService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/restaurants")
public class RestaurantController {

    @Autowired
    private RestaurantService restaurantService;

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private com.foodiego.backend.repository.RestaurantRepository restaurantRepository;

    @GetMapping
    public ResponseEntity<List<RestaurantResponse>> getRestaurants(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String cuisine,
            @RequestParam(required = false) Boolean vegOnly,
            @RequestParam(required = false) Double minRating,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng,
            @RequestParam(required = false, defaultValue = "rating") String sortBy) {

        List<RestaurantResponse> list = restaurantService.getRestaurants(
                search, cuisine, vegOnly, minRating, lat, lng, sortBy);
        return ResponseEntity.ok(list);
    }

    @GetMapping("/categories")
    public ResponseEntity<List<Map<String, Object>>> getCategories() {
        List<MenuItem> allItems = menuItemRepository.findAll();
        List<Restaurant> allRestaurants = restaurantRepository.findAll();

        // Only include approved & active restaurants on the customer home page
        List<Restaurant> approvedRestaurants = allRestaurants.stream()
                .filter(r -> r.isActive() && (r.getApprovalStatus() == ApprovalStatus.APPROVED
                        || "VERIFIED".equalsIgnoreCase(r.getVerificationStatus())
                        || "APPROVED".equalsIgnoreCase(r.getVerificationStatus())))
                .collect(Collectors.toList());

        Set<String> approvedRestaurantIds = approvedRestaurants.stream()
                .map(Restaurant::getId)
                .collect(Collectors.toSet());

        List<MenuItem> approvedItems = allItems.stream()
                .filter(m -> m.getRestaurantId() != null && approvedRestaurantIds.contains(m.getRestaurantId()))
                .collect(Collectors.toList());

        // Preferred order for common menu dish categories
        List<String> preferredCategoryOrder = List.of(
                "Biryani",
                "Dosas",
                "Burgers",
                "Pizza",
                "Pastas",
                "Breakfast",
                "Starters",
                "Main Course",
                "Desserts",
                "Ice Cream",
                "Sundaes",
                "Shakes",
                "Chaats",
                "Sweets",
                "Breads",
                "Rice",
                "Snacks",
                "Sides",
                "Salads",
                "Soups",
                "Tandoori",
                "Wraps",
                "Wings",
                "Bakery",
                "Coffee",
                "Beverages",
                "Thalis",
                "Street Food",
                "Fast Food",
                "Chinese",
                "Continental",
                "North Indian"
        );

        // Collect all distinct menu dish categories from approved restaurant menu items
        Set<String> distinctCategories = approvedItems.stream()
                .map(MenuItem::getCategory)
                .filter(c -> c != null && !c.isBlank())
                .map(String::trim)
                .collect(Collectors.toCollection(LinkedHashSet::new));

        // Order categories prioritizing preferred dish sequence, then any custom categories added by partners
        List<String> orderedCategories = new ArrayList<>();
        for (String pref : preferredCategoryOrder) {
            for (String actual : distinctCategories) {
                if (actual.equalsIgnoreCase(pref)) {
                    if (!orderedCategories.contains(actual)) {
                        orderedCategories.add(actual);
                    }
                }
            }
        }
        for (String actual : distinctCategories) {
            if (!orderedCategories.contains(actual)) {
                orderedCategories.add(actual);
            }
        }

        Map<String, Map<String, Object>> categoryMap = new LinkedHashMap<>();

        for (String catName : orderedCategories) {
            String key = catName.toLowerCase().trim();

            // Find matching approved restaurants count that serve dishes in this category
            long matchingRestaurants = approvedRestaurants.stream()
                    .filter(r -> approvedItems.stream().anyMatch(m ->
                            r.getId().equals(m.getRestaurantId()) &&
                            m.getCategory() != null &&
                            m.getCategory().equalsIgnoreCase(catName)))
                    .count();

            if (matchingRestaurants == 0) {
                continue;
            }

            // Find representative dish from menu items
            Optional<MenuItem> repItem = approvedItems.stream()
                    .filter(m -> m.getCategory() != null && m.getCategory().equalsIgnoreCase(catName))
                    .filter(m -> m.getImageUrl() != null && !m.getImageUrl().isBlank())
                    .findFirst();

            String repImage = repItem.map(MenuItem::getImageUrl).orElse(null);

            // Predefined curated image fallbacks for menu dish categories
            if (repImage == null || repImage.isBlank()) {
                switch (key) {
                    case "biryani" -> repImage = "/images/menu/meghana-special-biryani.jpg";
                    case "dosa", "dosas" -> repImage = "/images/menu/benne-masala-dosa.jpg";
                    case "breakfast" -> repImage = "/images/menu/idli-vada.jpg";
                    case "burgers", "burger" -> repImage = "/images/menu/truffles-chicken-cheese-burger.jpg";
                    case "pizza", "pizzas" -> repImage = "/images/menu/margherita-pizza.jpg";
                    case "pasta", "pastas" -> repImage = "/images/menu/arrabbiata-pasta.jpg";
                    case "starters", "starter" -> repImage = "/images/menu/chicken-65.jpg";
                    case "main course" -> repImage = "/images/menu/paneer-butter-masala.jpg";
                    case "desserts", "dessert" -> repImage = "/images/menu/chocolate-truffle-cake.jpg";
                    case "ice cream" -> repImage = "/images/menu/chocolate-ice-cream.jpg";
                    case "sundaes", "sundae" -> repImage = "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=400&q=80";
                    case "shakes", "shake" -> repImage = "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=400&q=80";
                    case "chaats", "chaat" -> repImage = "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400&q=80";
                    case "sweets", "sweet", "mithai" -> repImage = "/images/menu/mysore-pak.jpg";
                    case "breads", "bread" -> repImage = "https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=400&q=80";
                    case "rice" -> repImage = "/images/menu/empire-ghee-rice.jpg";
                    case "snacks", "snack" -> repImage = "/images/menu/burmese-samosa.jpg";
                    case "sides", "side" -> repImage = "/images/menu/nachos.jpg";
                    case "salads", "salad" -> repImage = "/images/menu/tea-leaf-salad.jpg";
                    case "soups", "soup" -> repImage = "/images/menu/samosa-soup.jpg";
                    case "tandoori", "kebabs", "kebab" -> repImage = "/images/menu/empire-tandoori-chicken.jpg";
                    case "wraps", "wrap" -> repImage = "/images/menu/truffles-egg-wrap.jpg";
                    case "wings", "wing" -> repImage = "/images/menu/chicken-wings.jpg";
                    case "bakery" -> repImage = "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=400&q=80";
                    case "coffee", "filter coffee", "cafe" -> repImage = "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=400&q=80";
                    case "beverages", "beverage" -> repImage = "/images/menu/hot-chocolate.jpg";
                    case "thalis", "thali" -> repImage = "/images/menu/special-thali.jpg";
                    case "street food" -> repImage = "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=400&q=80";
                    case "fast food" -> repImage = "/images/menu/truffles-chicken-cheese-burger.jpg";
                    case "chinese" -> repImage = "/images/menu/empire-chicken-fried-rice.jpg";
                    case "continental" -> repImage = "/images/menu/chicken-fajitas.jpg";
                    case "north indian" -> repImage = "/images/menu/special-thali.jpg";
                    case "south indian" -> repImage = "/images/menu/benne-masala-dosa.jpg";
                    default -> repImage = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80";
                }
            }

            Map<String, Object> catObj = new LinkedHashMap<>();
            catObj.put("id", key.replaceAll("[^a-z0-9]+", "-"));
            catObj.put("name", catName);
            catObj.put("categoryKey", catName);
            catObj.put("image", repImage);
            catObj.put("description", catName + " Specials");
            catObj.put("itemCount", (int) matchingRestaurants);
            categoryMap.put(key, catObj);
        }

        return ResponseEntity.ok(new ArrayList<>(categoryMap.values()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<RestaurantDetailResponse> getRestaurantById(
            @PathVariable String id,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng) {
        RestaurantDetailResponse detail = restaurantService.getRestaurantDetail(id, lat, lng);
        return ResponseEntity.ok(detail);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ROLE_RESTAURANT', 'ROLE_ADMIN')")
    public ResponseEntity<Restaurant> createRestaurant(@RequestBody Restaurant restaurant) {
        Restaurant created = restaurantService.createRestaurant(restaurant);
        return ResponseEntity.ok(created);
    }

    @PostMapping("/{restaurantId}/menu")
    @PreAuthorize("hasAnyRole('ROLE_RESTAURANT', 'ROLE_ADMIN')")
    public ResponseEntity<MenuItem> addMenuItem(
            @PathVariable String restaurantId,
            @RequestBody MenuItem menuItem) {
        menuItem.setRestaurantId(restaurantId);
        MenuItem created = restaurantService.addMenuItem(menuItem);
        return ResponseEntity.ok(created);
    }
}
