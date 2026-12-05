package com.foodiego.backend.services;

import com.foodiego.backend.dto.request.LoginRequest;
import com.foodiego.backend.dto.request.RegisterRequest;
import com.foodiego.backend.dto.response.JwtResponse;
import com.foodiego.backend.dto.response.UserProfileResponse;
import com.foodiego.backend.models.AccountStatus;
import com.foodiego.backend.models.DeliveryPartner;
import com.foodiego.backend.models.Restaurant;
import com.foodiego.backend.models.Role;
import com.foodiego.backend.models.User;
import com.foodiego.backend.repository.DeliveryPartnerRepository;
import com.foodiego.backend.repository.RestaurantRepository;
import com.foodiego.backend.repository.UserRepository;
import com.foodiego.backend.security.exceptions.AccountApprovalPendingException;
import com.foodiego.backend.security.exceptions.AccountRejectedException;
import com.foodiego.backend.security.jwt.JwtUtils;
import com.foodiego.backend.security.services.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private DeliveryPartnerRepository deliveryPartnerRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtUtils jwtUtils;

    public User registerUser(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Error: Email is already registered!");
        }

        // The very first user to sign up on the platform automatically becomes ROLE_ADMIN
        Role assignedRole = request.getRole() != null ? request.getRole() : Role.ROLE_CUSTOMER;
        if (userRepository.count() == 0) {
            assignedRole = Role.ROLE_ADMIN;
        }

        // In the two-step registration workflow, user accounts are created in ACTIVE status
        // so applicants can log in, complete their profile, upload documents, and submit for review.
        AccountStatus initialStatus = AccountStatus.ACTIVE;
        String initialAppStatus = (assignedRole == Role.ROLE_ADMIN || assignedRole == Role.ROLE_CUSTOMER)
                ? "APPROVED"
                : "DRAFT";

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail().toLowerCase().trim())
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .role(assignedRole)
                .status(initialStatus)
                .applicationStatus(initialAppStatus)
                .addresses(new ArrayList<>())
                .businessName(request.getBusinessName())
                .businessAddress(request.getBusinessAddress())
                .vehicleType(request.getVehicleType())
                .vehicleNumber(request.getVehicleNumber())
                .licenseNumber(request.getLicenseNumber())
                .build();

        User saved = userRepository.save(user);

        if (saved.getRole() == Role.ROLE_RESTAURANT) {
            String bName = request.getBusinessName() != null && !request.getBusinessName().isBlank()
                    ? request.getBusinessName()
                    : saved.getName() + "'s Kitchen";
            String bAddr = request.getBusinessAddress() != null && !request.getBusinessAddress().isBlank()
                    ? request.getBusinessAddress()
                    : "Bengaluru, Karnataka";

            Restaurant rest = Restaurant.builder()
                    .ownerId(saved.getId())
                    .name(bName)
                    .description("Fresh authentic cuisine and chef specialities by " + saved.getName())
                    .cuisineTypes(new ArrayList<>(java.util.List.of("South Indian", "North Indian", "Fast Food")))
                    .address(bAddr)
                    .city("Bengaluru")
                    .latitude(12.9716)
                    .longitude(77.5946)
                    .phone(saved.getPhone())
                    .email(saved.getEmail())
                    .bannerImageUrl("https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80")
                    .logoUrl("https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=200&q=80")
                    .verificationStatus("DRAFT")
                    .approvalStatus(com.foodiego.backend.models.ApprovalStatus.UNCLAIMED)
                    .isActive(false)
                    .isOpen(false)
                    .createdAt(java.time.Instant.now())
                    .updatedAt(java.time.Instant.now())
                    .build();

            restaurantRepository.save(rest);
        }

        if (saved.getRole() == Role.ROLE_DELIVERY) {
            String vehicleType = saved.getVehicleType() != null && !saved.getVehicleType().isBlank()
                    ? saved.getVehicleType().trim()
                    : "Two Wheeler";

            DeliveryPartner partner = DeliveryPartner.builder()
                    .userId(saved.getId())
                    .name(saved.getName())
                    .email(saved.getEmail())
                    .phone(saved.getPhone() != null && !saved.getPhone().isBlank() ? saved.getPhone().trim() : "")
                    .profileImageUrl(saved.getProfileImageUrl())
                    .vehicleType(vehicleType)
                    .vehicleModel(vehicleType)
                    .vehicleNumber(saved.getVehicleNumber() != null ? saved.getVehicleNumber().trim() : "")
                    .drivingLicenseNumber(saved.getLicenseNumber() != null ? saved.getLicenseNumber().trim() : "")
                    .documentStatus("DRAFT")
                    .isOnline(false)
                    .isActive(false)
                    .dutyStatus("OFFLINE")
                    .currentLatitude(12.9716)
                    .currentLongitude(77.5946)
                    .rating(0.0)
                    .totalRatingsCount(0)
                    .completedDeliveriesCount(0)
                    .cancelledDeliveriesCount(0)
                    .totalEarnings(0.0)
                    .todayEarnings(0.0)
                    .pendingPayout(0.0)
                    .createdAt(java.time.Instant.now())
                    .updatedAt(java.time.Instant.now())
                    .build();
            deliveryPartnerRepository.save(partner);
        }

        return saved;
    }

    /**
     * Resolves application status and metadata across User, Restaurant, and DeliveryPartner entities.
     */
    public Map<String, Object> resolvePartnerApplicationState(User user) {
        Map<String, Object> state = new LinkedHashMap<>();
        String appStatus = "APPROVED";
        String adminFeedback = user.getAdminFeedback();
        String restaurantId = null;
        String partnerId = null;
        java.time.Instant submittedAt = user.getApplicationSubmittedAt();
        java.time.Instant reviewedAt = user.getApplicationReviewedAt();
        String refNo = null;

        if (user.getRole() == Role.ROLE_RESTAURANT) {
            Optional<Restaurant> restOpt = restaurantRepository.findByOwnerId(user.getId());
            if (restOpt.isPresent()) {
                Restaurant r = restOpt.get();
                restaurantId = r.getId();
                if (submittedAt == null && r.getCreatedAt() != null) {
                    submittedAt = r.getCreatedAt();
                }
                if (reviewedAt == null && r.getUpdatedAt() != null) {
                    reviewedAt = r.getUpdatedAt();
                }
                refNo = "REST-" + (restaurantId.length() > 8 ? restaurantId.substring(restaurantId.length() - 8).toUpperCase() : restaurantId.toUpperCase());
                if (r.getAdminFeedback() != null && !r.getAdminFeedback().isBlank()) {
                    adminFeedback = r.getAdminFeedback();
                }

                if (com.foodiego.backend.models.ApprovalStatus.APPROVED.equals(r.getApprovalStatus()) ||
                        "VERIFIED".equalsIgnoreCase(r.getVerificationStatus()) ||
                        "APPROVED".equalsIgnoreCase(r.getVerificationStatus())) {
                    appStatus = "APPROVED";
                } else if ("CHANGES_REQUIRED".equalsIgnoreCase(r.getVerificationStatus())) {
                    appStatus = "CHANGES_REQUIRED";
                } else if ("REJECTED".equalsIgnoreCase(r.getVerificationStatus()) ||
                        com.foodiego.backend.models.ApprovalStatus.REJECTED.equals(r.getApprovalStatus())) {
                    appStatus = "REJECTED";
                } else if ("RESUBMITTED".equalsIgnoreCase(r.getVerificationStatus())) {
                    appStatus = "RESUBMITTED";
                } else if ("PENDING_VERIFICATION".equalsIgnoreCase(r.getVerificationStatus()) ||
                        com.foodiego.backend.models.ApprovalStatus.CLAIM_PENDING.equals(r.getApprovalStatus())) {
                    appStatus = "PENDING";
                } else {
                    appStatus = "DRAFT";
                }
            } else {
                appStatus = user.getApplicationStatus() != null ? user.getApplicationStatus() : "DRAFT";
            }
        } else if (user.getRole() == Role.ROLE_DELIVERY) {
            Optional<DeliveryPartner> dpOpt = deliveryPartnerRepository.findByUserId(user.getId());
            if (dpOpt.isEmpty()) {
                dpOpt = deliveryPartnerRepository.findByEmail(user.getEmail());
            }
            if (dpOpt.isPresent()) {
                DeliveryPartner dp = dpOpt.get();
                partnerId = dp.getId();
                if (submittedAt == null && dp.getCreatedAt() != null) {
                    submittedAt = dp.getCreatedAt();
                }
                if (reviewedAt == null && dp.getUpdatedAt() != null) {
                    reviewedAt = dp.getUpdatedAt();
                }
                refNo = "RIDER-" + (partnerId.length() > 8 ? partnerId.substring(partnerId.length() - 8).toUpperCase() : partnerId.toUpperCase());
                if (dp.getAdminFeedback() != null && !dp.getAdminFeedback().isBlank()) {
                    adminFeedback = dp.getAdminFeedback();
                }

                if ("VERIFIED".equalsIgnoreCase(dp.getDocumentStatus()) ||
                        "APPROVED".equalsIgnoreCase(dp.getDocumentStatus()) ||
                        Boolean.TRUE.equals(dp.getIsActive())) {
                    appStatus = "APPROVED";
                } else if ("CHANGES_REQUIRED".equalsIgnoreCase(dp.getDocumentStatus())) {
                    appStatus = "CHANGES_REQUIRED";
                } else if ("REJECTED".equalsIgnoreCase(dp.getDocumentStatus())) {
                    appStatus = "REJECTED";
                } else if ("RESUBMITTED".equalsIgnoreCase(dp.getDocumentStatus())) {
                    appStatus = "RESUBMITTED";
                } else if ("PENDING_VERIFICATION".equalsIgnoreCase(dp.getDocumentStatus())) {
                    appStatus = "PENDING";
                } else {
                    appStatus = "DRAFT";
                }
            } else {
                appStatus = user.getApplicationStatus() != null ? user.getApplicationStatus() : "DRAFT";
            }
        }

        if (refNo == null && user.getId() != null) {
            refNo = "APP-" + (user.getId().length() > 8 ? user.getId().substring(user.getId().length() - 8).toUpperCase() : user.getId().toUpperCase());
        }
        if (submittedAt == null && user.getCreatedAt() != null) {
            submittedAt = user.getCreatedAt();
        }

        state.put("applicationStatus", appStatus);
        state.put("adminFeedback", adminFeedback);
        state.put("restaurantId", restaurantId);
        state.put("partnerId", partnerId);
        state.put("applicationSubmittedAt", submittedAt != null ? submittedAt.toString() : null);
        state.put("applicationReviewedAt", reviewedAt != null ? reviewedAt.toString() : null);
        state.put("referenceNumber", refNo);
        return state;
    }

    public JwtResponse authenticateUser(LoginRequest request) {
        String normalizedEmail = request.getEmail().toLowerCase().trim();

        // Safe migration: if an existing legacy account was set to PENDING_VERIFICATION,
        // elevate it to ACTIVE so the user can log in and view their review status.
        Optional<User> userOpt = userRepository.findByEmail(normalizedEmail);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (user.getStatus() == AccountStatus.PENDING_VERIFICATION) {
                user.setStatus(AccountStatus.ACTIVE);
                userRepository.save(user);
            }
        }

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        normalizedEmail,
                        request.getPassword()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        User current = userRepository.findByEmail(normalizedEmail).orElse(null);
        Map<String, Object> state = (current != null)
                ? resolvePartnerApplicationState(current)
                : Map.of("applicationStatus", "APPROVED");

        return JwtResponse.builder()
                .token(jwt)
                .type("Bearer")
                .id(userDetails.getId())
                .name(userDetails.getName())
                .email(userDetails.getEmail())
                .phone(current != null ? current.getPhone() : null)
                .role(userDetails.getRole())
                .status(userDetails.getStatus())
                .applicationStatus((String) state.get("applicationStatus"))
                .adminFeedback((String) state.get("adminFeedback"))
                .restaurantId((String) state.get("restaurantId"))
                .partnerId((String) state.get("partnerId"))
                .build();
    }

    public UserProfileResponse getCurrentUserProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + email));

        Map<String, Object> state = resolvePartnerApplicationState(user);

        return UserProfileResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .role(user.getRole())
                .status(user.getStatus())
                .applicationStatus((String) state.get("applicationStatus"))
                .adminFeedback((String) state.get("adminFeedback"))
                .restaurantId((String) state.get("restaurantId"))
                .partnerId((String) state.get("partnerId"))
                .addresses(user.getAddresses())
                .profileImageUrl(user.getProfileImageUrl())
                .businessName(user.getBusinessName())
                .businessAddress(user.getBusinessAddress())
                .vehicleType(user.getVehicleType())
                .vehicleNumber(user.getVehicleNumber())
                .build();
    }

    public Map<String, Object> getAccountStatus(String email) {
        String normalizedEmail = email != null ? email.toLowerCase().trim() : "";
        Optional<User> userOpt = userRepository.findByEmail(normalizedEmail);
        Map<String, Object> statusMap = new LinkedHashMap<>();

        if (userOpt.isEmpty()) {
            statusMap.put("found", false);
            statusMap.put("status", "NOT_FOUND");
            statusMap.put("message", "No account registered with this email.");
            return statusMap;
        }

        User user = userOpt.get();
        Map<String, Object> state = resolvePartnerApplicationState(user);
        String appStatus = (String) state.get("applicationStatus");

        statusMap.put("found", true);
        statusMap.put("email", user.getEmail());
        statusMap.put("name", user.getName());
        statusMap.put("role", user.getRole().name());
        statusMap.put("status", user.getStatus().name());
        statusMap.put("applicationStatus", appStatus);
        statusMap.put("adminFeedback", state.get("adminFeedback"));
        statusMap.put("restaurantId", state.get("restaurantId"));
        statusMap.put("partnerId", state.get("partnerId"));
        statusMap.put("applicationSubmittedAt", state.get("applicationSubmittedAt"));
        statusMap.put("applicationReviewedAt", state.get("applicationReviewedAt"));
        statusMap.put("referenceNumber", state.get("referenceNumber"));
        statusMap.put("businessName", user.getBusinessName());
        statusMap.put("vehicleType", user.getVehicleType());
        statusMap.put("isApproved", "APPROVED".equalsIgnoreCase(appStatus));
        statusMap.put("isPending", "PENDING".equalsIgnoreCase(appStatus) || "RESUBMITTED".equalsIgnoreCase(appStatus));
        statusMap.put("isChangesRequired", "CHANGES_REQUIRED".equalsIgnoreCase(appStatus));
        statusMap.put("isRejected", "REJECTED".equalsIgnoreCase(appStatus));
        statusMap.put("isDraft", "DRAFT".equalsIgnoreCase(appStatus));

        return statusMap;
    }
}
