package com.foodiego.backend.dto.response;

import com.foodiego.backend.models.AccountStatus;
import com.foodiego.backend.models.Address;
import com.foodiego.backend.models.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileResponse {
    private String id;
    private String name;
    private String email;
    private String phone;
    private Role role;
    private AccountStatus status;
    private List<Address> addresses;
    private String profileImageUrl;
    private String businessName;
    private String businessAddress;
    private String vehicleType;
    private String vehicleNumber;
    private String applicationStatus;
    private String adminFeedback;
    private String restaurantId;
    private String partnerId;
    private String token;
}
