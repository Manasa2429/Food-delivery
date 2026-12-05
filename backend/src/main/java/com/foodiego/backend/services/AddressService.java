package com.foodiego.backend.services;

import com.foodiego.backend.dto.request.AddressRequest;
import com.foodiego.backend.models.Address;
import com.foodiego.backend.models.User;
import com.foodiego.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class AddressService {

    @Autowired
    private UserRepository userRepository;

    public List<Address> getUserAddresses(String email) {
        User user = getUserByEmail(email);
        return user.getAddresses() != null ? user.getAddresses() : new ArrayList<>();
    }

    public Address addAddress(String email, AddressRequest request) {
        User user = getUserByEmail(email);
        List<Address> addresses = user.getAddresses() != null ? user.getAddresses() : new ArrayList<>();

        // If this is set as default or is the first address, ensure others are not default
        boolean shouldBeDefault = request.isDefault() || addresses.isEmpty();
        if (shouldBeDefault) {
            addresses.forEach(a -> a.setDefault(false));
        }

        Address newAddress = Address.builder()
                .id(UUID.randomUUID().toString())
                .label(request.getLabel() != null && !request.getLabel().isBlank() ? request.getLabel().toUpperCase() : "HOME")
                .street(request.getStreet())
                .city(request.getCity() != null && !request.getCity().isBlank() ? request.getCity() : "Bengaluru")
                .state(request.getState() != null && !request.getState().isBlank() ? request.getState() : "Karnataka")
                .zipCode(request.getZipCode() != null && !request.getZipCode().isBlank() ? request.getZipCode() : "560001")
                .latitude(request.getLatitude() != null ? request.getLatitude() : 12.9716)
                .longitude(request.getLongitude() != null ? request.getLongitude() : 77.5946)
                .isDefault(shouldBeDefault)
                .build();

        addresses.add(newAddress);
        user.setAddresses(addresses);
        userRepository.save(user);

        return newAddress;
    }

    public Address updateAddress(String email, String addressId, AddressRequest request) {
        User user = getUserByEmail(email);
        List<Address> addresses = user.getAddresses();
        if (addresses == null) {
            throw new IllegalArgumentException("No addresses found for user");
        }

        Address existing = addresses.stream()
                .filter(a -> a.getId().equals(addressId))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Address not found with ID: " + addressId));

        if (request.isDefault()) {
            addresses.forEach(a -> a.setDefault(false));
            existing.setDefault(true);
        }

        existing.setLabel(request.getLabel() != null ? request.getLabel().toUpperCase() : existing.getLabel());
        existing.setStreet(request.getStreet() != null ? request.getStreet() : existing.getStreet());
        existing.setCity(request.getCity() != null ? request.getCity() : existing.getCity());
        existing.setState(request.getState() != null ? request.getState() : existing.getState());
        existing.setZipCode(request.getZipCode() != null ? request.getZipCode() : existing.getZipCode());
        if (request.getLatitude() != null) existing.setLatitude(request.getLatitude());
        if (request.getLongitude() != null) existing.setLongitude(request.getLongitude());

        userRepository.save(user);
        return existing;
    }

    public void deleteAddress(String email, String addressId) {
        User user = getUserByEmail(email);
        List<Address> addresses = user.getAddresses();
        if (addresses != null) {
            boolean wasDefault = addresses.stream()
                    .anyMatch(a -> a.getId().equals(addressId) && a.isDefault());

            addresses.removeIf(a -> a.getId().equals(addressId));

            // If removed address was default, make the first remaining address default
            if (wasDefault && !addresses.isEmpty()) {
                addresses.get(0).setDefault(true);
            }

            user.setAddresses(addresses);
            userRepository.save(user);
        }
    }

    public Address setDefaultAddress(String email, String addressId) {
        User user = getUserByEmail(email);
        List<Address> addresses = user.getAddresses();
        if (addresses == null) {
            throw new IllegalArgumentException("No addresses found");
        }

        Address selected = null;
        for (Address addr : addresses) {
            if (addr.getId().equals(addressId)) {
                addr.setDefault(true);
                selected = addr;
            } else {
                addr.setDefault(false);
            }
        }

        if (selected == null) {
            throw new IllegalArgumentException("Address not found with ID: " + addressId);
        }

        userRepository.save(user);
        return selected;
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + email));
    }
}
