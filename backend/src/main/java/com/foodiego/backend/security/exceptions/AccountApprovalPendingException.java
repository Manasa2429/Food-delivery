package com.foodiego.backend.security.exceptions;

import com.foodiego.backend.models.Role;
import lombok.Getter;

@Getter
public class AccountApprovalPendingException extends RuntimeException {
    private final Role role;
    private final String name;
    private final String email;
    private final String businessName;

    public AccountApprovalPendingException(Role role, String name, String email, String businessName, String message) {
        super(message);
        this.role = role;
        this.name = name;
        this.email = email;
        this.businessName = businessName;
    }
}
