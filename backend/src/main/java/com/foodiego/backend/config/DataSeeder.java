package com.foodiego.backend.config;

import com.foodiego.backend.models.DeliveryPartner;
import com.foodiego.backend.models.OrderStatus;
import com.foodiego.backend.repository.DeliveryPartnerRepository;
import com.foodiego.backend.repository.OrderRepository;
import com.foodiego.backend.repository.RestaurantRepository;
import com.foodiego.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DeliveryPartnerRepository deliveryPartnerRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Override
    public void run(String... args) {
        System.out.println("==================================================================");
        System.out.println(">>> FoodieGo Database initialized in Clean State (0 initial records).");
        System.out.println(">>> Current users count: " + userRepository.count());
        System.out.println(">>> Current restaurants count: " + restaurantRepository.count());
        System.out.println(">>> System Rule: The FIRST user to sign up automatically becomes ROLE_ADMIN.");

        // Synchronize delivery partner documents to their real data
        List<DeliveryPartner> partners = deliveryPartnerRepository.findAll();
        for (DeliveryPartner dp : partners) {
            boolean changed = false;

            if (dp.getUserId() != null) {
                userRepository.findById(dp.getUserId()).ifPresent(u -> {
                    if (u.getVehicleType() != null && !u.getVehicleType().isBlank()) {
                        dp.setVehicleType(u.getVehicleType());
                        if (dp.getVehicleModel() == null || "TVS Jupiter 125".equalsIgnoreCase(dp.getVehicleModel())) {
                            dp.setVehicleModel(u.getVehicleType());
                        }
                    }
                    if (u.getVehicleNumber() != null && !u.getVehicleNumber().isBlank()) {
                        dp.setVehicleNumber(u.getVehicleNumber());
                    } else if ("KA 05 EQ 8821".equalsIgnoreCase(dp.getVehicleNumber())) {
                        dp.setVehicleNumber("Pending");
                    }
                });
            }

            long realTrips = orderRepository.findByDeliveryPartnerIdOrderByCreatedAtDesc(dp.getId()).stream()
                    .filter(o -> o.getOrderStatus() == OrderStatus.DELIVERED)
                    .count();

            if (dp.getCompletedDeliveriesCount() == null || dp.getCompletedDeliveriesCount() > realTrips || dp.getCompletedDeliveriesCount() == 214) {
                dp.setCompletedDeliveriesCount((int) realTrips);
                changed = true;
            }

            if (realTrips == 0) {
                if (dp.getRating() != null && (dp.getRating() >= 4.9 || dp.getRating() == 5.0)) {
                    dp.setRating(0.0);
                    changed = true;
                }
                if (dp.getTotalEarnings() != null && dp.getTotalEarnings() >= 12200.0) {
                    dp.setTotalEarnings(0.0);
                    changed = true;
                }
            }

            if ("TVS Jupiter 125".equalsIgnoreCase(dp.getVehicleModel()) && dp.getVehicleType() != null) {
                dp.setVehicleModel(dp.getVehicleType());
                changed = true;
            }

            if (changed) {
                deliveryPartnerRepository.save(dp);
            }
        }
        System.out.println(">>> Synchronized " + partners.size() + " delivery partners to real performance records.");
        System.out.println("==================================================================");
    }
}
