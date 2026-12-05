package com.foodiego.backend.dto.response;

import com.foodiego.backend.models.AccountStatus;
import com.foodiego.backend.models.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JwtResponse {
    private String token;
    @Builder.Default
    private String type = "Bearer";
    private String id;
    private String name;
    private String email;
    private String phone;
    private Role role;
    private AccountStatus status;
    private String applicationStatus;
    private String adminFeedback;
    private String restaurantId;
    private String partnerId;
}
