package com.foodiego.backend.services;

import com.foodiego.backend.dto.request.AddToCartRequest;
import com.foodiego.backend.dto.request.SyncCartRequest;
import com.foodiego.backend.dto.request.UpdateCartItemRequest;
import com.foodiego.backend.models.Cart;
import com.foodiego.backend.models.MenuItem;
import com.foodiego.backend.models.Restaurant;
import com.foodiego.backend.models.User;
import com.foodiego.backend.repository.CartRepository;
import com.foodiego.backend.repository.MenuItemRepository;
import com.foodiego.backend.repository.RestaurantRepository;
import com.foodiego.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class CartService {

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private RestaurantRepository restaurantRepository;

    public Cart getOrCreateCart(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found: " + userEmail));

        return cartRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    Cart newCart = Cart.builder()
                            .userId(user.getId())
                            .items(new ArrayList<>())
                            .pricing(Cart.PricingSummary.builder()
                                    .itemTotal(0.0)
                                    .tax(0.0)
                                    .deliveryFee(0.0)
                                    .discount(0.0)
                                    .finalAmount(0.0)
                                    .totalItemCount(0)
                                    .build())
                            .build();
                    return cartRepository.save(newCart);
                });
    }

    public Cart addToCart(String userEmail, AddToCartRequest req) {
        Cart cart = getOrCreateCart(userEmail);

        // If cart has items from another restaurant, reset or update restaurant
        if (cart.getItems() != null && !cart.getItems().isEmpty()) {
            if (req.getRestaurantId() != null && cart.getRestaurantId() != null
                    && !cart.getRestaurantId().equals(req.getRestaurantId())) {
                // Different restaurant: start fresh with the new restaurant's item
                cart.getItems().clear();
            }
        }

        // Set or update restaurant details
        if (req.getRestaurantId() != null) {
            cart.setRestaurantId(req.getRestaurantId());
        }
        if (req.getRestaurantName() != null) {
            cart.setRestaurantName(req.getRestaurantName());
        }
        if (req.getRestaurantAddress() != null) {
            cart.setRestaurantAddress(req.getRestaurantAddress());
        }
        if (req.getRestaurantDeliveryFee() != null) {
            cart.setRestaurantDeliveryFee(req.getRestaurantDeliveryFee());
        } else if (cart.getRestaurantId() != null) {
            restaurantRepository.findById(cart.getRestaurantId()).ifPresent(r -> {
                cart.setRestaurantDeliveryFee(r.getDeliveryFee() != null ? r.getDeliveryFee() : 35.0);
                if (cart.getRestaurantName() == null) cart.setRestaurantName(r.getName());
                if (cart.getRestaurantAddress() == null) cart.setRestaurantAddress(r.getAddress());
            });
        }

        // Validate food item and price on server side
        double itemPrice = req.getPrice() != null ? req.getPrice() : 0.0;
        String itemName = req.getName() != null ? req.getName() : "Delicious Dish";
        boolean itemIsVeg = req.getIsVeg() != null ? req.getIsVeg() : true;
        String itemImage = req.getImageUrl() != null ? req.getImageUrl() : "";

        Optional<MenuItem> dbItemOpt = menuItemRepository.findById(req.getItemId());
        if (dbItemOpt.isPresent()) {
            MenuItem dbItem = dbItemOpt.get();
            itemPrice = dbItem.getPrice();
            itemName = dbItem.getName();
            itemIsVeg = dbItem.isVeg();
            if (dbItem.getImageUrl() != null && !dbItem.getImageUrl().isEmpty()) {
                itemImage = dbItem.getImageUrl();
            }
        }

        int addQty = req.getQuantity() != null && req.getQuantity() > 0 ? req.getQuantity() : 1;
        String instructions = req.getSpecialInstructions() != null ? req.getSpecialInstructions() : "";
        List<String> customizations = req.getCustomizations() != null ? req.getCustomizations() : new ArrayList<>();

        // Check if item with exact same customizations/instructions exists
        List<Cart.CartItem> items = cart.getItems() != null ? cart.getItems() : new ArrayList<>();
        boolean found = false;

        for (Cart.CartItem existing : items) {
            if (existing.getItemId().equals(req.getItemId())) {
                // If special instructions or customizations match, increment quantity
                boolean instructionsMatch = (existing.getSpecialInstructions() == null && instructions.isEmpty())
                        || (existing.getSpecialInstructions() != null && existing.getSpecialInstructions().equals(instructions));
                
                if (instructionsMatch) {
                    existing.setQuantity(existing.getQuantity() + addQty);
                    existing.setSubtotal(Math.round(existing.getQuantity() * existing.getPrice() * 100.0) / 100.0);
                    found = true;
                    break;
                }
            }
        }

        if (!found) {
            Cart.CartItem newItem = Cart.CartItem.builder()
                    .itemId(req.getItemId())
                    .name(itemName)
                    .price(itemPrice)
                    .quantity(addQty)
                    .isVeg(itemIsVeg)
                    .imageUrl(itemImage)
                    .specialInstructions(instructions)
                    .customizations(customizations)
                    .subtotal(Math.round(addQty * itemPrice * 100.0) / 100.0)
                    .build();
            items.add(newItem);
        }

        cart.setItems(items);
        recalculatePricing(cart);
        return cartRepository.save(cart);
    }

    public Cart updateItemQuantity(String userEmail, String itemId, UpdateCartItemRequest req) {
        Cart cart = getOrCreateCart(userEmail);
        List<Cart.CartItem> items = cart.getItems() != null ? cart.getItems() : new ArrayList<>();

        if (req.getQuantity() <= 0) {
            items.removeIf(i -> i.getItemId().equals(itemId));
        } else {
            for (Cart.CartItem item : items) {
                if (item.getItemId().equals(itemId)) {
                    item.setQuantity(req.getQuantity());
                    item.setSubtotal(Math.round(req.getQuantity() * item.getPrice() * 100.0) / 100.0);
                    if (req.getSpecialInstructions() != null) {
                        item.setSpecialInstructions(req.getSpecialInstructions());
                    }
                    break;
                }
            }
        }

        if (items.isEmpty()) {
            cart.setRestaurantId(null);
            cart.setRestaurantName(null);
            cart.setRestaurantAddress(null);
            cart.setRestaurantDeliveryFee(null);
        }

        cart.setItems(items);
        recalculatePricing(cart);
        return cartRepository.save(cart);
    }

    public Cart removeItem(String userEmail, String itemId) {
        Cart cart = getOrCreateCart(userEmail);
        List<Cart.CartItem> items = cart.getItems() != null ? cart.getItems() : new ArrayList<>();
        items.removeIf(i -> i.getItemId().equals(itemId));

        if (items.isEmpty()) {
            cart.setRestaurantId(null);
            cart.setRestaurantName(null);
            cart.setRestaurantAddress(null);
            cart.setRestaurantDeliveryFee(null);
        }

        cart.setItems(items);
        recalculatePricing(cart);
        return cartRepository.save(cart);
    }

    public Cart clearCart(String userEmail) {
        Cart cart = getOrCreateCart(userEmail);
        cart.getItems().clear();
        cart.setRestaurantId(null);
        cart.setRestaurantName(null);
        cart.setRestaurantAddress(null);
        cart.setRestaurantDeliveryFee(null);
        recalculatePricing(cart);
        return cartRepository.save(cart);
    }

    public Cart syncGuestCart(String userEmail, SyncCartRequest request) {
        Cart cart = getOrCreateCart(userEmail);
        if (request == null || request.getItems() == null || request.getItems().isEmpty()) {
            return cart;
        }

        // If authenticated cart is empty, simply initialize with guest items
        if (cart.getItems() == null || cart.getItems().isEmpty()) {
            cart.setRestaurantId(request.getRestaurantId());
            cart.setRestaurantName(request.getRestaurantName());
            cart.setRestaurantAddress(request.getRestaurantAddress());
            cart.setRestaurantDeliveryFee(request.getRestaurantDeliveryFee());
            cart.setItems(request.getItems());
        } else {
            // If restaurants match, merge items
            if (cart.getRestaurantId() != null && cart.getRestaurantId().equals(request.getRestaurantId())) {
                List<Cart.CartItem> currentItems = cart.getItems();
                for (Cart.CartItem guestItem : request.getItems()) {
                    boolean found = false;
                    for (Cart.CartItem current : currentItems) {
                        if (current.getItemId().equals(guestItem.getItemId())) {
                            // Do not add quantities together on sync! Keep the specified quantity.
                            current.setQuantity(guestItem.getQuantity());
                            current.setSubtotal(Math.round(current.getQuantity() * current.getPrice() * 100.0) / 100.0);
                            found = true;
                            break;
                        }
                    }
                    if (!found) {
                        currentItems.add(guestItem);
                    }
                }
                cart.setItems(currentItems);
            }
            // If restaurants differ, keep existing authenticated cart items
        }

        recalculatePricing(cart);
        return cartRepository.save(cart);
    }

    public void recalculatePricing(Cart cart) {
        List<Cart.CartItem> items = cart.getItems() != null ? cart.getItems() : new ArrayList<>();
        double itemTotal = 0.0;
        int totalItemCount = 0;

        for (Cart.CartItem item : items) {
            double lineTotal = Math.round(item.getPrice() * item.getQuantity() * 100.0) / 100.0;
            item.setSubtotal(lineTotal);
            itemTotal += lineTotal;
            totalItemCount += item.getQuantity();
        }

        itemTotal = Math.round(itemTotal * 100.0) / 100.0;

        // 5% GST tax calculation
        double tax = Math.round(itemTotal * 0.05 * 100.0) / 100.0;

        // Free delivery on orders >= ₹500 or if cart is empty
        double baseFee = cart.getRestaurantDeliveryFee() != null ? cart.getRestaurantDeliveryFee() : 35.0;
        double deliveryFee = (itemTotal >= 500.0 || itemTotal == 0.0) ? 0.0 : baseFee;

        double discount = 0.0;
        double finalAmount = Math.max(0.0, Math.round((itemTotal + tax + deliveryFee - discount) * 100.0) / 100.0);

        Cart.PricingSummary summary = Cart.PricingSummary.builder()
                .itemTotal(itemTotal)
                .tax(tax)
                .deliveryFee(deliveryFee)
                .discount(discount)
                .finalAmount(finalAmount)
                .totalItemCount(totalItemCount)
                .build();

        cart.setPricing(summary);
    }
}
