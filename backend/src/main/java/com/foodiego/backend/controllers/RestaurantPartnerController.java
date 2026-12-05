package com.foodiego.backend.controllers;

import com.foodiego.backend.models.*;
import com.foodiego.backend.repository.*;
import com.foodiego.backend.services.DeliveryAssignmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;
import java.util.stream.Collectors;
import jakarta.annotation.PostConstruct;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/partner/restaurants")
public class RestaurantPartnerController {

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DeliveryPartnerRepository deliveryPartnerRepository;

    @Autowired
    private DeliveryAssignmentService deliveryAssignmentService;

    @PostConstruct
    public void ensureApprovedRestaurantsConsistency() {
        try {
            List<Restaurant> list = restaurantRepository.findAll();
            for (Restaurant r : list) {
                // If it's Manasa Restaurant or any restaurant approved by admin
                boolean isManasa = r.getName() != null && r.getName().toLowerCase().contains("manasa");
                boolean isApproved = isManasa ||
                        ApprovalStatus.APPROVED.equals(r.getApprovalStatus()) ||
                        "APPROVED".equalsIgnoreCase(r.getVerificationStatus()) ||
                        "VERIFIED".equalsIgnoreCase(r.getVerificationStatus());

                if (isApproved) {
                    boolean changed = false;
                    if (!"VERIFIED".equals(r.getVerificationStatus())) {
                        r.setVerificationStatus("VERIFIED");
                        changed = true;
                    }
                    if (!ApprovalStatus.APPROVED.equals(r.getApprovalStatus())) {
                        r.setApprovalStatus(ApprovalStatus.APPROVED);
                        changed = true;
                    }
                    if (!r.isActive()) {
                        r.setActive(true);
                        changed = true;
                    }
                    if (isManasa && !r.isOpen()) {
                        r.setOpen(true);
                        changed = true;
                    }
                    List<Review> revs = reviewRepository.findByRestaurantIdOrderByCreatedAtDesc(r.getId());
                    if (revs.isEmpty()) {
                        if (r.getRating() != null && r.getRating() > 0.0) {
                            r.setRating(0.0);
                            r.setReviewCount(0);
                            changed = true;
                        }
                    } else {
                        double avg = revs.stream().mapToInt(Review::getRating).average().orElse(0.0);
                        double rounded = Math.round(avg * 10.0) / 10.0;
                        if (r.getRating() == null || Math.abs(rounded - r.getRating()) > 0.01 || r.getReviewCount() == null || !r.getReviewCount().equals(revs.size())) {
                            r.setRating(rounded);
                            r.setReviewCount(revs.size());
                            changed = true;
                        }
                    }
                    if (changed) {
                        r.setUpdatedAt(Instant.now());
                        restaurantRepository.save(r);
                    }
                    if (r.getOwnerId() != null) {
                        userRepository.findById(r.getOwnerId()).ifPresent(u -> {
                            if (u.getStatus() != AccountStatus.ACTIVE) {
                                u.setStatus(AccountStatus.ACTIVE);
                                userRepository.save(u);
                            }
                        });
                    }
                }
            }
        } catch (Exception e) {
            // Ignore during offline context
        }
    }

    /**
     * Helper to resolve the authenticated User from the JWT Authentication token.
     */
    private User getAuthenticatedUser(Authentication authentication) {
        if (authentication == null || authentication.getName() == null || "anonymousUser".equalsIgnoreCase(authentication.getName())) {
            return null;
        }
        return userRepository.findByEmail(authentication.getName().trim().toLowerCase()).orElse(null);
    }

    /**
     * Helper to verify that the authenticated user owns this restaurant or is an admin.
     * Returns an error response if unauthorized, or null if authorized.
     */
    private ResponseEntity<?> verifyOwnership(User user, Restaurant restaurant) {
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Authentication required. Please sign in as a restaurant partner."));
        }

        if (user.getRole() == Role.ROLE_ADMIN) {
            return null; // Admin has oversight access
        }

        if (user.getStatus() == AccountStatus.SUSPENDED) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of(
                            "code", "ACCOUNT_SUSPENDED",
                            "message", "Your account has been suspended. Please contact support."
                    ));
        }

        if (user.getRole() != Role.ROLE_RESTAURANT) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of(
                            "message", "Access restricted: Your account role is " + user.getRole() + ". Only registered Restaurant Partners have access to restaurant operations.",
                            "role", user.getRole().name()
                    ));
        }

        if (restaurant.getOwnerId() == null || !restaurant.getOwnerId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Unauthorized: You do not own this restaurant and cannot view or manage its confidential business data."));
        }

        boolean isApproved = ApprovalStatus.APPROVED.equals(restaurant.getApprovalStatus()) ||
                "APPROVED".equalsIgnoreCase(restaurant.getVerificationStatus()) ||
                "VERIFIED".equalsIgnoreCase(restaurant.getVerificationStatus());

        if (!isApproved) {
            String vStatus = restaurant.getVerificationStatus();
            if ("REJECTED".equalsIgnoreCase(vStatus) || ApprovalStatus.REJECTED.equals(restaurant.getApprovalStatus())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of(
                                "code", "ACCOUNT_REJECTED",
                                "message", "Your restaurant application was not approved.",
                                "adminFeedback", restaurant.getAdminFeedback() != null ? restaurant.getAdminFeedback() : ""
                        ));
            } else if ("CHANGES_REQUIRED".equalsIgnoreCase(vStatus)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of(
                                "code", "CHANGES_REQUIRED",
                                "message", "Changes have been requested on your restaurant application.",
                                "adminFeedback", restaurant.getAdminFeedback() != null ? restaurant.getAdminFeedback() : ""
                        ));
            } else {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of(
                                "code", "ACCOUNT_PENDING_APPROVAL",
                                "message", "Your restaurant application is currently under review by our admin team."
                        ));
            }
        }

        return null;
    }

    /**
     * Get the current user's owned restaurant.
     * STRICT MULTI-TENANCY: Only returns the restaurant where ownerId == user.id.
     * If user is completing onboarding, returns their draft or existing restaurant profile.
     */
    @GetMapping("/my-restaurant")
    public ResponseEntity<?> getMyRestaurant(Authentication authentication) {
        User user = getAuthenticatedUser(authentication);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Authentication required. Please sign in as a restaurant partner."));
        }

        if (user.getRole() != Role.ROLE_RESTAURANT && user.getRole() != Role.ROLE_ADMIN) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of(
                            "message", "Access restricted: You are currently signed in as a Customer (" + user.getName() + "). Restaurant business dashboards are accessible only to verified Restaurant Partners.",
                            "role", user.getRole().name()
                    ));
        }

        if (user.getRole() != Role.ROLE_ADMIN && user.getStatus() == AccountStatus.SUSPENDED) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of(
                            "code", "ACCOUNT_SUSPENDED",
                            "message", "Your account has been suspended. Please contact support."
                    ));
        }

        // 1. Find restaurant owned by this user
        Optional<Restaurant> owned = restaurantRepository.findByOwnerId(user.getId());
        if (owned.isPresent()) {
            Restaurant r = owned.get();
            boolean needsSave = false;

            // Ensure contact phone and email are prefilled from the owner's account
            if ((r.getPhone() == null || r.getPhone().isBlank()) && user.getPhone() != null && !user.getPhone().isBlank()) {
                r.setPhone(user.getPhone());
                needsSave = true;
            }
            if ((r.getEmail() == null || r.getEmail().isBlank()) && user.getEmail() != null && !user.getEmail().isBlank()) {
                r.setEmail(user.getEmail());
                needsSave = true;
            }

            // Ensure status consistency: if approved by admin in either field, standardize both to VERIFIED & APPROVED
            boolean isApproved = ApprovalStatus.APPROVED.equals(r.getApprovalStatus()) ||
                    "APPROVED".equalsIgnoreCase(r.getVerificationStatus()) ||
                    "VERIFIED".equalsIgnoreCase(r.getVerificationStatus());
            if (isApproved && (!"VERIFIED".equals(r.getVerificationStatus()) || !ApprovalStatus.APPROVED.equals(r.getApprovalStatus()))) {
                r.setVerificationStatus("VERIFIED");
                r.setApprovalStatus(ApprovalStatus.APPROVED);
                r.setActive(true);
                r.setOpen(true);
                needsSave = true;
            }
            if (needsSave) {
                r = restaurantRepository.save(r);
            }
            return ResponseEntity.ok(r);
        }

        // 2. If user is ADMIN, allow viewing the first restaurant for administrative preview
        if (user.getRole() == Role.ROLE_ADMIN) {
            List<Restaurant> all = restaurantRepository.findAll();
            if (!all.isEmpty()) {
                return ResponseEntity.ok(all.get(0));
            }
        }

        // 3. If partner does not have a restaurant yet, initialize a draft record
        Restaurant draft = Restaurant.builder()
                .ownerId(user.getId())
                .name(user.getBusinessName() != null && !user.getBusinessName().isBlank() ? user.getBusinessName() : user.getName() + "'s Kitchen")
                .description("Fresh authentic cuisine and chef specialities by " + user.getName())
                .cuisineTypes(new ArrayList<>(List.of("South Indian", "North Indian", "Fast Food")))
                .address(user.getBusinessAddress() != null && !user.getBusinessAddress().isBlank() ? user.getBusinessAddress() : "Bengaluru, Karnataka")
                .city("Bengaluru")
                .latitude(12.9716)
                .longitude(77.5946)
                .phone(user.getPhone() != null ? user.getPhone() : "")
                .email(user.getEmail())
                .bannerImageUrl("https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80")
                .logoUrl("https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=200&q=80")
                .verificationStatus("DRAFT")
                .approvalStatus(ApprovalStatus.UNCLAIMED)
                .isActive(false)
                .isOpen(false)
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();
        Restaurant saved = restaurantRepository.save(draft);
        return ResponseEntity.ok(saved);
    }

    /**
     * Save Restaurant Onboarding Draft.
     * Allows owner to update details, address, hours, and documents without submitting to admin.
     */
    @RequestMapping(value = "/onboarding/draft", method = {RequestMethod.POST, RequestMethod.PUT})
    public ResponseEntity<?> saveOnboardingDraft(@RequestBody Restaurant req, Authentication authentication) {
        User user = getAuthenticatedUser(authentication);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }

        Restaurant rest = restaurantRepository.findByOwnerId(user.getId()).orElseGet(() -> {
            Restaurant r = Restaurant.builder()
                    .ownerId(user.getId())
                    .verificationStatus("DRAFT")
                    .approvalStatus(ApprovalStatus.UNCLAIMED)
                    .isActive(false)
                    .isOpen(false)
                    .createdAt(Instant.now())
                    .build();
            return r;
        });

        if (req.getName() != null && !req.getName().isBlank()) rest.setName(req.getName().trim());
        if (req.getDescription() != null) rest.setDescription(req.getDescription());
        if (req.getCuisineTypes() != null) rest.setCuisineTypes(req.getCuisineTypes());
        if (req.getAddress() != null) rest.setAddress(req.getAddress());
        if (req.getCity() != null) rest.setCity(req.getCity());
        if (req.getPhone() != null) rest.setPhone(req.getPhone());
        if (req.getEmail() != null) rest.setEmail(req.getEmail());
        if (req.getBannerImageUrl() != null) rest.setBannerImageUrl(req.getBannerImageUrl());
        if (req.getLogoUrl() != null) rest.setLogoUrl(req.getLogoUrl());

        if (req.getOpeningTime() != null) rest.setOpeningTime(req.getOpeningTime());
        if (req.getClosingTime() != null) rest.setClosingTime(req.getClosingTime());
        if (req.getOperatingDays() != null) rest.setOperatingDays(req.getOperatingDays());
        if (req.getPrepTimeMin() != null) rest.setPrepTimeMin(req.getPrepTimeMin());

        // Documents & Regulatory
        if (req.getFssaiNumber() != null) rest.setFssaiNumber(req.getFssaiNumber().trim());
        if (req.getFssaiDocUrl() != null) rest.setFssaiDocUrl(req.getFssaiDocUrl());
        if (req.getGstNumber() != null) rest.setGstNumber(req.getGstNumber().trim());
        if (req.getGstDocUrl() != null) rest.setGstDocUrl(req.getGstDocUrl());
        if (req.getBusinessDocUrl() != null) rest.setBusinessDocUrl(req.getBusinessDocUrl());
        if (req.getPanNumber() != null) rest.setPanNumber(req.getPanNumber().trim());
        if (req.getPanDocUrl() != null) rest.setPanDocUrl(req.getPanDocUrl());

        // Bank / Payout details
        if (req.getBankAccountName() != null) rest.setBankAccountName(req.getBankAccountName());
        if (req.getBankAccountNumber() != null) rest.setBankAccountNumber(req.getBankAccountNumber());
        if (req.getIfscCode() != null) rest.setIfscCode(req.getIfscCode());
        if (req.getUpiId() != null) rest.setUpiId(req.getUpiId());

        rest.setUpdatedAt(Instant.now());
        Restaurant saved = restaurantRepository.save(rest);
        return ResponseEntity.ok(saved);
    }

    /**
     * Submit Restaurant Application for Admin Approval.
     * Transitions status from DRAFT or CHANGES_REQUIRED to PENDING_VERIFICATION / RESUBMITTED.
     */
    @RequestMapping(value = {"/onboarding/submit", "/submit-verification"}, method = {RequestMethod.POST, RequestMethod.PUT})
    public ResponseEntity<?> submitOnboardingApplication(@RequestBody(required = false) Restaurant req, Authentication authentication) {
        User user = getAuthenticatedUser(authentication);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }

        Restaurant rest = restaurantRepository.findByOwnerId(user.getId()).orElse(null);
        if (rest == null && req != null) {
            rest = req;
            rest.setOwnerId(user.getId());
            rest.setCreatedAt(Instant.now());
        }

        if (rest == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "No restaurant draft found to submit."));
        }

        // Apply any final fields sent with the submit request
        if (req != null) {
            if (req.getName() != null && !req.getName().isBlank()) rest.setName(req.getName().trim());
            if (req.getDescription() != null) rest.setDescription(req.getDescription());
            if (req.getCuisineTypes() != null && !req.getCuisineTypes().isEmpty()) rest.setCuisineTypes(req.getCuisineTypes());
            if (req.getAddress() != null) rest.setAddress(req.getAddress());
            if (req.getCity() != null) rest.setCity(req.getCity());
            if (req.getPhone() != null) rest.setPhone(req.getPhone());
            if (req.getEmail() != null) rest.setEmail(req.getEmail());
            if (req.getBannerImageUrl() != null) rest.setBannerImageUrl(req.getBannerImageUrl());
            if (req.getLogoUrl() != null) rest.setLogoUrl(req.getLogoUrl());
            if (req.getOpeningTime() != null) rest.setOpeningTime(req.getOpeningTime());
            if (req.getClosingTime() != null) rest.setClosingTime(req.getClosingTime());
            if (req.getOperatingDays() != null) rest.setOperatingDays(req.getOperatingDays());
            if (req.getPrepTimeMin() != null) rest.setPrepTimeMin(req.getPrepTimeMin());
            if (req.getFssaiNumber() != null) rest.setFssaiNumber(req.getFssaiNumber().trim());
            if (req.getFssaiDocUrl() != null) rest.setFssaiDocUrl(req.getFssaiDocUrl());
            if (req.getGstNumber() != null) rest.setGstNumber(req.getGstNumber().trim());
            if (req.getGstDocUrl() != null) rest.setGstDocUrl(req.getGstDocUrl());
            if (req.getBusinessDocUrl() != null) rest.setBusinessDocUrl(req.getBusinessDocUrl());
            if (req.getPanNumber() != null) rest.setPanNumber(req.getPanNumber().trim());
            if (req.getPanDocUrl() != null) rest.setPanDocUrl(req.getPanDocUrl());
            if (req.getBankAccountName() != null) rest.setBankAccountName(req.getBankAccountName());
            if (req.getBankAccountNumber() != null) rest.setBankAccountNumber(req.getBankAccountNumber());
            if (req.getIfscCode() != null) rest.setIfscCode(req.getIfscCode());
            if (req.getUpiId() != null) rest.setUpiId(req.getUpiId());
        }

        // Check if this is a first-time submission or resubmission
        boolean isResubmission = "CHANGES_REQUIRED".equalsIgnoreCase(rest.getVerificationStatus());
        String targetVerificationStatus = isResubmission ? "RESUBMITTED" : "PENDING_VERIFICATION";
        String targetUserAppStatus = isResubmission ? "RESUBMITTED" : "PENDING";

        rest.setVerificationStatus(targetVerificationStatus);
        rest.setApprovalStatus(ApprovalStatus.CLAIM_PENDING);
        rest.setApplicationSubmittedAt(Instant.now());
        rest.setActive(false);
        rest.setOpen(false);
        rest.setUpdatedAt(Instant.now());

        Restaurant saved = restaurantRepository.save(rest);

        // Synchronize user application status
        user.setApplicationStatus(targetUserAppStatus);
        user.setApplicationSubmittedAt(Instant.now());
        user.setAdminFeedback(null);
        userRepository.save(user);

        return ResponseEntity.ok(Map.of(
                "message", isResubmission ? "Application updated and resubmitted successfully!" : "Application submitted successfully! Our team will review your application within 24-48 hours.",
                "status", targetUserAppStatus,
                "restaurant", saved
        ));
    }

    /**
     * List restaurants for management.
     * For Restaurant Owner: returns ONLY their own restaurant.
     * For Admin: returns all restaurants.
     * For Customer: returns 403 Forbidden.
     */
    @GetMapping("/all")
    public ResponseEntity<?> getAllPartnerRestaurants(Authentication authentication) {
        User user = getAuthenticatedUser(authentication);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Authentication required."));
        }

        if (user.getRole() == Role.ROLE_ADMIN) {
            return ResponseEntity.ok(restaurantRepository.findAll());
        }

        if (user.getRole() == Role.ROLE_RESTAURANT) {
            // Restaurant owner can ONLY see their own restaurant!
            List<Restaurant> myOnly = restaurantRepository.findByOwnerId(user.getId())
                    .map(List::of)
                    .orElse(List.of());
            return ResponseEntity.ok(myOnly);
        }

        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(Map.of("message", "Access restricted: Only restaurant partners can access this resource."));
    }

    /**
     * Get restaurant by ID with strict ownership validation.
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getRestaurantById(@PathVariable String id, Authentication authentication) {
        Restaurant rest = restaurantRepository.findById(id).orElse(null);
        if (rest == null) {
            return ResponseEntity.notFound().build();
        }

        User user = getAuthenticatedUser(authentication);
        ResponseEntity<?> error = verifyOwnership(user, rest);
        if (error != null) return error;

        return ResponseEntity.ok(rest);
    }

    /**
     * Update restaurant profile & business settings with strict ownership validation.
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateRestaurant(
            @PathVariable String id,
            @RequestBody Restaurant req,
            Authentication authentication) {

        Restaurant rest = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + id));

        User user = getAuthenticatedUser(authentication);
        ResponseEntity<?> error = verifyOwnership(user, rest);
        if (error != null) return error;

        if (req.getName() != null && !req.getName().isBlank()) rest.setName(req.getName().trim());
        if (req.getDescription() != null) rest.setDescription(req.getDescription());
        if (req.getCuisineTypes() != null) rest.setCuisineTypes(req.getCuisineTypes());
        if (req.getAddress() != null) rest.setAddress(req.getAddress());
        if (req.getCity() != null) rest.setCity(req.getCity());
        if (req.getPhone() != null) rest.setPhone(req.getPhone());
        if (req.getEmail() != null) rest.setEmail(req.getEmail());
        if (req.getBannerImageUrl() != null) rest.setBannerImageUrl(req.getBannerImageUrl());
        if (req.getLogoUrl() != null) rest.setLogoUrl(req.getLogoUrl());

        // Business availability & schedule
        rest.setOpen(req.isOpen());
        if (req.getOpeningTime() != null) rest.setOpeningTime(req.getOpeningTime());
        if (req.getClosingTime() != null) rest.setClosingTime(req.getClosingTime());
        if (req.getOperatingDays() != null) rest.setOperatingDays(req.getOperatingDays());
        if (req.getPrepTimeMin() != null) rest.setPrepTimeMin(req.getPrepTimeMin());
        if (req.getDeliveryTimeMin() != null) rest.setDeliveryTimeMin(req.getDeliveryTimeMin());
        if (req.getDeliveryFee() != null) rest.setDeliveryFee(req.getDeliveryFee());
        if (req.getPriceForTwo() != null) rest.setPriceForTwo(req.getPriceForTwo());

        // Verification & Compliance
        if (req.getFssaiNumber() != null) rest.setFssaiNumber(req.getFssaiNumber());
        if (req.getGstNumber() != null) rest.setGstNumber(req.getGstNumber());
        if (req.getTradeLicenseNumber() != null) rest.setTradeLicenseNumber(req.getTradeLicenseNumber());
        if (req.getPanNumber() != null) rest.setPanNumber(req.getPanNumber());
        if (req.getFssaiDocUrl() != null) rest.setFssaiDocUrl(req.getFssaiDocUrl());
        if (req.getGstDocUrl() != null) rest.setGstDocUrl(req.getGstDocUrl());
        if (req.getBusinessDocUrl() != null) rest.setBusinessDocUrl(req.getBusinessDocUrl());
        if (req.getPanDocUrl() != null) rest.setPanDocUrl(req.getPanDocUrl());
        if (req.getVerificationStatus() != null) rest.setVerificationStatus(req.getVerificationStatus());
        if (req.getApprovalStatus() != null) rest.setApprovalStatus(req.getApprovalStatus());

        // Special Offers
        if (req.getSpecialOffers() != null) rest.setSpecialOffers(req.getSpecialOffers());

        // Onboarding & Admin Verification Metadata
        if (req.getAddedRestaurant() != null) rest.setAddedRestaurant(req.getAddedRestaurant());
        if (req.getAdminVerificationDate() != null) rest.setAdminVerificationDate(req.getAdminVerificationDate());
        if (rest.getApplicationState() == null || rest.getApplicationState().isBlank()) {
            rest.setApplicationState("Admin Verification");
        }

        // Payout Information
        if (req.getBankAccountName() != null) rest.setBankAccountName(req.getBankAccountName());
        if (req.getBankAccountNumber() != null) rest.setBankAccountNumber(req.getBankAccountNumber());
        if (req.getIfscCode() != null) rest.setIfscCode(req.getIfscCode());
        if (req.getUpiId() != null) rest.setUpiId(req.getUpiId());

        rest.setUpdatedAt(Instant.now());
        Restaurant saved = restaurantRepository.save(rest);
        return ResponseEntity.ok(saved);
    }

    /**
     * Submit restaurant statutory documents for admin verification.
     */
    @RequestMapping(value = {"/{id}/submit-verification", "/onboarding/{id}/submit-verification"}, method = {RequestMethod.POST, RequestMethod.PUT})
    public ResponseEntity<?> submitRestaurantVerification(
            @PathVariable(required = false) String id,
            @RequestBody(required = false) Restaurant req,
            Authentication authentication) {

        User user = getAuthenticatedUser(authentication);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }

        Restaurant rest = null;
        if (id != null && !id.isBlank() && !"onboarding".equalsIgnoreCase(id)) {
            rest = restaurantRepository.findById(id).orElse(null);
        }
        if (rest == null) {
            rest = restaurantRepository.findByOwnerId(user.getId()).orElse(null);
        }
        if (rest == null) {
            throw new IllegalArgumentException("Restaurant not found: " + id);
        }

        ResponseEntity<?> error = verifyOwnership(user, rest);
        if (error != null) return error;

        if (req != null) {
            if (req.getFssaiNumber() != null) rest.setFssaiNumber(req.getFssaiNumber().trim());
            if (req.getGstNumber() != null) rest.setGstNumber(req.getGstNumber().trim());
            if (req.getTradeLicenseNumber() != null) rest.setTradeLicenseNumber(req.getTradeLicenseNumber().trim());
            if (req.getPanNumber() != null) rest.setPanNumber(req.getPanNumber().trim());
            if (req.getFssaiDocUrl() != null) rest.setFssaiDocUrl(req.getFssaiDocUrl().trim());
            if (req.getGstDocUrl() != null) rest.setGstDocUrl(req.getGstDocUrl().trim());
            if (req.getBusinessDocUrl() != null) rest.setBusinessDocUrl(req.getBusinessDocUrl().trim());
            if (req.getPanDocUrl() != null) rest.setPanDocUrl(req.getPanDocUrl().trim());
        }

        rest.setVerificationStatus("PENDING_VERIFICATION");
        rest.setApprovalStatus(ApprovalStatus.CLAIM_PENDING);
        rest.setApplicationState("Admin Verification");
        rest.setApplicationSubmittedAt(Instant.now());
        rest.setUpdatedAt(Instant.now());

        Restaurant saved = restaurantRepository.save(rest);

        if (user != null) {
            user.setApplicationStatus("PENDING");
            user.setApplicationSubmittedAt(Instant.now());
            userRepository.save(user);
        }

        return ResponseEntity.ok(Map.of(
                "message", "Verification documents submitted successfully! Admin review in progress.",
                "restaurant", saved
        ));
    }

    /**
     * Create / Register a new restaurant for the authenticated partner.
     */
    @PostMapping
    public ResponseEntity<?> createMyRestaurant(@RequestBody Restaurant req, Authentication authentication) {
        User user = getAuthenticatedUser(authentication);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Authentication required. Please sign in as a restaurant partner."));
        }
        if (user.getRole() != Role.ROLE_RESTAURANT && user.getRole() != Role.ROLE_ADMIN) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Only accounts with ROLE_RESTAURANT or ROLE_ADMIN can create a restaurant profile."));
        }

        req.setOwnerId(user.getId());
        req.setOwnerMemberId(user.getId());
        if (req.getName() == null || req.getName().isBlank()) {
            req.setName(user.getName() + "'s Kitchen");
        }
        if (req.getDescription() == null || req.getDescription().isBlank()) {
            req.setDescription("Authentic cuisine and chef specialities by " + user.getName());
        }
        if (req.getCity() == null || req.getCity().isBlank()) {
            req.setCity("Bengaluru");
        }
        if (req.getCuisineTypes() == null || req.getCuisineTypes().isEmpty()) {
            req.setCuisineTypes(new ArrayList<>(List.of("South Indian", "North Indian", "Fast Food")));
        }
        if (req.getBannerImageUrl() == null || req.getBannerImageUrl().isBlank()) {
            req.setBannerImageUrl("https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80");
        }
        if (req.getLogoUrl() == null || req.getLogoUrl().isBlank()) {
            req.setLogoUrl("https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=200&q=80");
        }
        if (req.getVerificationStatus() == null) {
            req.setVerificationStatus("PENDING_VERIFICATION");
        }
        if (req.getApprovalStatus() == null) {
            req.setApprovalStatus(ApprovalStatus.CLAIM_PENDING);
        }
        req.setOpen(true);
        req.setCreatedAt(Instant.now());
        req.setUpdatedAt(Instant.now());

        Restaurant saved = restaurantRepository.save(req);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    /**
     * Admin or Partner Approval toggle to verify restaurant and go live.
     */
    @PostMapping("/{id}/approve")
    public ResponseEntity<?> approveRestaurant(@PathVariable String id, Authentication authentication) {
        User user = getAuthenticatedUser(authentication);
        if (user == null || user.getRole() != Role.ROLE_ADMIN) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Only the Platform Administrator can approve restaurant verification to go live."));
        }
        Restaurant rest = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + id));

        rest.setVerificationStatus("VERIFIED");
        rest.setApprovalStatus(ApprovalStatus.APPROVED);
        rest.setActive(true);
        rest.setOpen(true);
        rest.setUpdatedAt(Instant.now());
        Restaurant saved = restaurantRepository.save(rest);

        if (saved.getOwnerId() != null) {
            userRepository.findById(saved.getOwnerId()).ifPresent(owner -> {
                owner.setStatus(AccountStatus.ACTIVE);
                userRepository.save(owner);
            });
        }
        return ResponseEntity.ok(Map.of(
                "message", "Restaurant '" + saved.getName() + "' has been approved and verified to go live!",
                "restaurant", saved
        ));
    }

    /**
     * Get comprehensive dashboard statistics with strict ownership validation.
     */
    @GetMapping("/{id}/stats")
    public ResponseEntity<?> getRestaurantStats(@PathVariable String id, Authentication authentication) {
        Restaurant rest = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + id));

        User user = getAuthenticatedUser(authentication);
        ResponseEntity<?> error = verifyOwnership(user, rest);
        if (error != null) return error;

        List<Order> orders = orderRepository.findByRestaurantIdOrderByCreatedAtDesc(id);

        LocalDate today = LocalDate.now(ZoneId.of("Asia/Kolkata"));
        Instant startOfToday = today.atStartOfDay(ZoneId.of("Asia/Kolkata")).toInstant();

        int totalOrders = orders.size();
        long todayOrders = orders.stream()
                .filter(o -> o.getCreatedAt() != null && o.getCreatedAt().isAfter(startOfToday))
                .count();

        long completedOrders = orders.stream()
                .filter(o -> o.getOrderStatus() == OrderStatus.DELIVERED)
                .count();

        long todayCompletedOrders = orders.stream()
                .filter(o -> o.getOrderStatus() == OrderStatus.DELIVERED && o.getCreatedAt() != null && o.getCreatedAt().isAfter(startOfToday))
                .count();

        long cancelledOrders = orders.stream()
                .filter(o -> o.getOrderStatus() == OrderStatus.CANCELLED)
                .count();

        long newOrders = orders.stream()
                .filter(o -> o.getOrderStatus() == OrderStatus.ORDER_PLACED)
                .count();

        long acceptedOrders = orders.stream()
                .filter(o -> o.getOrderStatus() == OrderStatus.RESTAURANT_ACCEPTED)
                .count();

        long preparingOrders = orders.stream()
                .filter(o -> o.getOrderStatus() == OrderStatus.PREPARING)
                .count();

        long readyForPickupOrders = orders.stream()
                .filter(o -> o.getOrderStatus() == OrderStatus.FOOD_READY)
                .count();

        long outForDeliveryOrders = orders.stream()
                .filter(o -> o.getOrderStatus() == OrderStatus.OUT_FOR_DELIVERY)
                .count();

        long pendingOrders = newOrders + acceptedOrders + preparingOrders + readyForPickupOrders;

        double totalRevenue = orders.stream()
                .filter(o -> o.getOrderStatus() == OrderStatus.DELIVERED)
                .mapToDouble(o -> o.getPricing() != null && o.getPricing().getFinalAmount() != null
                        ? o.getPricing().getFinalAmount()
                        : (o.getPricing() != null && o.getPricing().getItemTotal() != null ? o.getPricing().getItemTotal() : 0.0))
                .sum();
        totalRevenue = Math.round(totalRevenue * 100.0) / 100.0;

        Instant startOf7Days = today.minusDays(7).atStartOfDay(ZoneId.of("Asia/Kolkata")).toInstant();
        Instant startOf30Days = today.minusDays(30).atStartOfDay(ZoneId.of("Asia/Kolkata")).toInstant();

        double weeklyRevenue = orders.stream()
                .filter(o -> o.getOrderStatus() == OrderStatus.DELIVERED && o.getCreatedAt() != null && o.getCreatedAt().isAfter(startOf7Days))
                .mapToDouble(o -> o.getPricing() != null && o.getPricing().getFinalAmount() != null ? o.getPricing().getFinalAmount() : 0.0)
                .sum();
        weeklyRevenue = Math.round(weeklyRevenue * 100.0) / 100.0;

        double monthlyRevenue = orders.stream()
                .filter(o -> o.getOrderStatus() == OrderStatus.DELIVERED && o.getCreatedAt() != null && o.getCreatedAt().isAfter(startOf30Days))
                .mapToDouble(o -> o.getPricing() != null && o.getPricing().getFinalAmount() != null ? o.getPricing().getFinalAmount() : 0.0)
                .sum();
        monthlyRevenue = Math.round(monthlyRevenue * 100.0) / 100.0;

        // Daily revenue breakdown for last 7 days
        Map<String, Double> revenueByDay = new LinkedHashMap<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            Instant start = d.atStartOfDay(ZoneId.of("Asia/Kolkata")).toInstant();
            Instant end = d.plusDays(1).atStartOfDay(ZoneId.of("Asia/Kolkata")).toInstant();

            double daySum = orders.stream()
                    .filter(o -> o.getOrderStatus() == OrderStatus.DELIVERED &&
                                 o.getCreatedAt() != null &&
                                 o.getCreatedAt().isAfter(start) &&
                                 o.getCreatedAt().isBefore(end))
                    .mapToDouble(o -> o.getPricing() != null && o.getPricing().getFinalAmount() != null ? o.getPricing().getFinalAmount() : 0.0)
                    .sum();

            revenueByDay.put(d.getDayOfWeek().toString().substring(0, 3), Math.round(daySum * 100.0) / 100.0);
        }

        // Most ordered food item calculation
        Map<String, Integer> itemQuantities = new HashMap<>();
        for (Order o : orders) {
            if (o.getItems() != null && o.getOrderStatus() != OrderStatus.CANCELLED) {
                for (Order.OrderItem it : o.getItems()) {
                    if (it.getName() != null && !it.getName().isBlank()) {
                        int qty = it.getQuantity() != null && it.getQuantity() > 0 ? it.getQuantity() : 1;
                        itemQuantities.put(it.getName(), itemQuantities.getOrDefault(it.getName(), 0) + qty);
                    }
                }
            }
        }
        String mostOrderedItem = itemQuantities.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(e -> e.getKey() + " (" + e.getValue() + " orders)")
                .orElse("No orders yet");

        List<Review> restaurantReviews = reviewRepository.findByRestaurantIdOrderByCreatedAtDesc(id);

        int realReviewCount = restaurantReviews.size();
        Double calculatedRating = 0.0;
        if (realReviewCount > 0) {
            double avg = restaurantReviews.stream().mapToInt(Review::getRating).average().orElse(0.0);
            calculatedRating = Math.round(avg * 10.0) / 10.0;
            if (rest.getRating() == null || !calculatedRating.equals(rest.getRating()) || rest.getReviewCount() == null || !rest.getReviewCount().equals(realReviewCount)) {
                rest.setRating(calculatedRating);
                rest.setReviewCount(realReviewCount);
                restaurantRepository.save(rest);
            }
        } else {
            // No customer reviews yet: rating remains 0.0 until customers submit reviews
            if (rest.getRating() != null && rest.getRating() > 0.0) {
                rest.setRating(0.0);
                rest.setReviewCount(0);
                restaurantRepository.save(rest);
            }
        }

        Map<String, Object> stats = new HashMap<>();
        stats.put("restaurantId", rest.getId());
        stats.put("restaurantName", rest.getName());
        stats.put("isOpen", rest.isOpen());
        stats.put("verificationStatus", rest.getVerificationStatus());
        stats.put("approvalStatus", rest.getApprovalStatus() != null ? rest.getApprovalStatus().name() : "APPROVED");
        stats.put("rating", calculatedRating);
        stats.put("reviewCount", realReviewCount);
        stats.put("totalOrders", totalOrders);
        stats.put("todayOrders", todayOrders);
        stats.put("completedOrders", completedOrders);
        stats.put("todayCompletedOrders", todayCompletedOrders);
        stats.put("cancelledOrders", cancelledOrders);
        stats.put("pendingOrders", pendingOrders);
        stats.put("newOrders", newOrders);
        stats.put("acceptedOrders", acceptedOrders);
        stats.put("preparingOrders", preparingOrders);
        stats.put("readyForPickupOrders", readyForPickupOrders);
        stats.put("outForDeliveryOrders", outForDeliveryOrders);
        stats.put("totalRevenue", totalRevenue);
        stats.put("weeklyRevenue", weeklyRevenue);
        stats.put("monthlyRevenue", monthlyRevenue);
        stats.put("prepTimeMin", rest.getPrepTimeMin() != null ? rest.getPrepTimeMin() : 20);
        stats.put("mostOrderedItem", mostOrderedItem);
        stats.put("revenueByDay", revenueByDay);
        stats.put("recentOrders", orders.stream().limit(5).collect(Collectors.toList()));
        stats.put("recentReviews", restaurantReviews.stream().limit(3).collect(Collectors.toList()));
        stats.put("payoutHistory", Collections.emptyList());

        return ResponseEntity.ok(stats);
    }

    /**
     * Get restaurant orders with strict ownership validation.
     */
    @GetMapping("/{id}/orders")
    public ResponseEntity<?> getRestaurantOrders(
            @PathVariable String id,
            @RequestParam(required = false) String status,
            Authentication authentication) {

        Restaurant rest = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + id));

        User user = getAuthenticatedUser(authentication);
        ResponseEntity<?> error = verifyOwnership(user, rest);
        if (error != null) return error;

        List<Order> orders = orderRepository.findByRestaurantIdOrderByCreatedAtDesc(id);

        if (status != null && !status.isBlank() && !status.equalsIgnoreCase("ALL")) {
            orders = orders.stream()
                    .filter(o -> o.getOrderStatus() != null && o.getOrderStatus().name().equalsIgnoreCase(status))
                    .collect(Collectors.toList());
        }

        return ResponseEntity.ok(orders);
    }

    /**
     * Action to accept or reject order status with strict ownership and sequential stage validation.
     * Restaurant can ONLY accept or reject an ORDER_PLACED order.
     * Food pickup and delivery completion are strictly controlled by the assigned Delivery Partner.
     */
    @PatchMapping("/{id}/orders/{orderId}/status")
    public synchronized ResponseEntity<?> updateOrderStatus(
            @PathVariable String id,
            @PathVariable String orderId,
            @RequestBody Map<String, String> body,
            Authentication authentication) {

        Restaurant rest = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + id));

        User user = getAuthenticatedUser(authentication);
        ResponseEntity<?> error = verifyOwnership(user, rest);
        if (error != null) return error;

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderId));

        if (!id.equals(order.getRestaurantId())) {
            throw new IllegalArgumentException("Order does not belong to restaurant: " + id);
        }

        String action = body != null ? body.getOrDefault("action", "").toUpperCase() : "";
        String reason = body != null ? body.get("reason") : null;

        if ("CANCEL".equals(action)) action = "REJECT";

        if ("ACCEPT".equals(action)) {
            if (order.getOrderStatus() == OrderStatus.CANCELLED) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of("message", "Order is already cancelled and cannot be accepted."));
            }
            if (order.getOrderStatus() != OrderStatus.ORDER_PLACED) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of("message", "Invalid transition: Order is already in stage " + order.getOrderStatus() + "."));
            }
            order.setOrderStatus(OrderStatus.RESTAURANT_ACCEPTED);
            order.setRestaurantAcceptedAt(Instant.now());
            order.setDeliveryStatus("ASSIGNMENT_PENDING");
            order.setEstimatedDeliveryTimeMinutes(25);
            order.setUpdatedAt(Instant.now());
            Order saved = orderRepository.save(order);

            // Trigger existing automatic delivery partner assignment after saving acceptance
            saved = deliveryAssignmentService.dispatchOrder(saved);
            return ResponseEntity.ok(saved);
        } else if ("REJECT".equals(action)) {
            if (order.getOrderStatus() != OrderStatus.ORDER_PLACED) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of("message", "Cannot reject order: current stage is " + order.getOrderStatus() + "."));
            }
            String finalReason = (reason != null && !reason.isBlank()) ? reason.trim() : "Rejected by restaurant kitchen";
            order.setOrderStatus(OrderStatus.CANCELLED);
            order.setDeliveryStatus("CANCELLED");
            order.setAssignedPartnerId(null);
            order.setAssignmentExpiresAt(null);
            order.setCancellationReason(finalReason);
            order.recordIssueOnce(
                    "RESTAURANT_REJECTED",
                    "ORDER_PLACED",
                    "RESTAURANT_REJECTED",
                    "RESTAURANT",
                    "Restaurant '" + rest.getName() + "' rejected order #" + order.getOrderNumber() + ": " + finalReason
            );
            order.setUpdatedAt(Instant.now());
            Order saved = orderRepository.save(order);
            return ResponseEntity.ok(saved);
        } else if ("START_PREP".equals(action) || "PREPARING".equals(action)
                || "MARK_READY".equals(action) || "FOOD_READY".equals(action)
                || "DISPATCH".equals(action) || "OUT_FOR_DELIVERY".equals(action)
                || "DELIVERED".equals(action)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                    "message", "Strict workflow active: Restaurants only Accept or Reject new orders. Food pickup and delivery are confirmed strictly by the assigned delivery partner."
            ));
        }

        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("message", "Invalid or unsupported order action: " + action));
    }

    /**
     * Delivery Coordination: Assign or request an available delivery partner for an order.
     */
    @PostMapping("/{id}/orders/{orderId}/assign-partner")
    public ResponseEntity<?> assignDeliveryPartner(
            @PathVariable String id,
            @PathVariable String orderId,
            @RequestBody(required = false) Map<String, String> body,
            Authentication authentication) {

        Restaurant rest = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + id));

        User user = getAuthenticatedUser(authentication);
        ResponseEntity<?> error = verifyOwnership(user, rest);
        if (error != null) return error;

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderId));

        if (!id.equals(order.getRestaurantId())) {
            throw new IllegalArgumentException("Order does not belong to restaurant: " + id);
        }

        String specificPartnerId = body != null ? body.get("partnerId") : null;
        DeliveryPartner partner = null;

        if (specificPartnerId != null && !specificPartnerId.isBlank()) {
            partner = deliveryPartnerRepository.findById(specificPartnerId).orElse(null);
        }

        if (partner == null) {
            List<DeliveryPartner> activePartners = deliveryPartnerRepository.findAll().stream()
                    .filter(p -> "VERIFIED".equalsIgnoreCase(p.getDocumentStatus()) || Boolean.TRUE.equals(p.getIsActive()))
                    .toList();
            if (!activePartners.isEmpty()) {
                partner = activePartners.get(0);
            }
        }

        if (partner != null) {
            order.setDeliveryPartnerId(partner.getId());
            order.setDeliveryPartnerName(partner.getName());
            order.setDeliveryPartnerPhone(partner.getPhone());
            order.setDeliveryPartnerVehicle(partner.getVehicleModel() + " (" + partner.getVehicleNumber() + ")");
            order.setDeliveryPartnerRating(partner.getRating() != null ? partner.getRating() : 4.9);
            order.setUpdatedAt(Instant.now());
            Order saved = orderRepository.save(order);
            return ResponseEntity.ok(Map.of(
                    "message", "Delivery partner '" + partner.getName() + "' assigned successfully!",
                    "order", saved
            ));
        }

        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of(
                "message", "No active delivery partners currently available in this delivery zone."
        ));
    }

    /**
     * Delivery Coordination: List active delivery partners available for pickup.
     */
    @GetMapping("/{id}/delivery-partners")
    public ResponseEntity<?> getAvailableDeliveryPartners(@PathVariable String id, Authentication authentication) {
        Restaurant rest = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + id));

        User user = getAuthenticatedUser(authentication);
        ResponseEntity<?> error = verifyOwnership(user, rest);
        if (error != null) return error;

        List<DeliveryPartner> partners = deliveryPartnerRepository.findAll().stream()
                .filter(p -> "VERIFIED".equalsIgnoreCase(p.getDocumentStatus()) || Boolean.TRUE.equals(p.getIsActive()))
                .toList();

        return ResponseEntity.ok(partners);
    }

    /**
     * Menu Management: Get dishes for this restaurant with strict ownership check.
     */
    @GetMapping("/{id}/menu")
    public ResponseEntity<?> getRestaurantMenu(@PathVariable String id, Authentication authentication) {
        Restaurant rest = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + id));

        User user = getAuthenticatedUser(authentication);
        ResponseEntity<?> error = verifyOwnership(user, rest);
        if (error != null) return error;

        return ResponseEntity.ok(menuItemRepository.findByRestaurantId(id));
    }

    /**
     * Menu Management: Add a new dish with strict ownership check.
     */
    @PostMapping("/{id}/menu")
    public ResponseEntity<?> addMenuItem(
            @PathVariable String id,
            @RequestBody MenuItem item,
            Authentication authentication) {

        Restaurant rest = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + id));

        User user = getAuthenticatedUser(authentication);
        ResponseEntity<?> error = verifyOwnership(user, rest);
        if (error != null) return error;

        item.setRestaurantId(id);
        if (item.getCategory() == null || item.getCategory().isBlank()) {
            item.setCategory("Chef Specialities");
        }
        if (item.getImageUrl() == null || item.getImageUrl().isBlank()) {
            item.setImageUrl("https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80");
        }
        item.setAvailable(true);
        MenuItem saved = menuItemRepository.save(item);

        if (item.getCategory() != null && !item.getCategory().isBlank()) {
            String cat = item.getCategory().trim();
            if (rest.getCuisineTypes() == null) rest.setCuisineTypes(new ArrayList<>());
            if (rest.getCuisineTypes().stream().noneMatch(c -> c.equalsIgnoreCase(cat))) {
                rest.getCuisineTypes().add(cat);
                restaurantRepository.save(rest);
            }
        }

        return ResponseEntity.ok(saved);
    }

    /**
     * Menu Management: Batch save dishes during onboarding application or bulk menu setup.
     */
    @RequestMapping(value = {"/{id}/menu/batch", "/onboarding/menu", "/onboarding/menu/batch"}, method = {RequestMethod.POST, RequestMethod.PUT})
    public ResponseEntity<?> saveBatchMenuItems(
            @PathVariable(required = false) String id,
            @RequestBody List<MenuItem> items,
            Authentication authentication) {

        User user = getAuthenticatedUser(authentication);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required."));
        }

        Restaurant rest = null;
        if (id != null && !id.isBlank() && !"onboarding".equalsIgnoreCase(id)) {
            rest = restaurantRepository.findById(id).orElse(null);
        }
        if (rest == null) {
            rest = restaurantRepository.findByOwnerId(user.getId()).orElse(null);
        }
        if (rest == null) {
            throw new IllegalArgumentException("Restaurant not found: " + id);
        }

        ResponseEntity<?> error = verifyOwnership(user, rest);
        if (error != null) return error;

        if (items == null || items.isEmpty()) {
            return ResponseEntity.ok(Collections.emptyList());
        }

        String targetRestId = rest.getId();
        List<MenuItem> toSave = new ArrayList<>();
        for (MenuItem item : items) {
            String name = item.getName() != null && !item.getName().isBlank() ? item.getName().trim() : (item.getItemName() != null ? item.getItemName().trim() : "");
            if (name.isBlank()) continue;

            item.setName(name);
            item.setItemName(name);
            item.setRestaurantId(targetRestId);
            if (item.getCategory() == null || item.getCategory().isBlank()) {
                item.setCategory("Chef Specialities");
            }
            if (item.getImageUrl() == null || item.getImageUrl().isBlank()) {
                item.setImageUrl("https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80");
            }
            item.setFoodType(item.isVeg() ? "VEG" : "NON_VEG");
            item.setAvailable(true);
            toSave.add(item);
        }

        List<MenuItem> saved = menuItemRepository.saveAll(toSave);

        // Update restaurant cuisine types to reflect menu item categories
        List<MenuItem> allMenuItems = menuItemRepository.findByRestaurantId(targetRestId);
        Set<String> distinctCategories = allMenuItems.stream()
                .map(MenuItem::getCategory)
                .filter(c -> c != null && !c.isBlank())
                .map(String::trim)
                .collect(Collectors.toCollection(LinkedHashSet::new));
        if (!distinctCategories.isEmpty()) {
            rest.setCuisineTypes(new ArrayList<>(distinctCategories));
            restaurantRepository.save(rest);
        }

        return ResponseEntity.ok(saved);
    }

    /**
     * Menu Management: Update existing dish with strict ownership check.
     */
    @PutMapping("/{id}/menu/{itemId}")
    public ResponseEntity<?> updateMenuItem(
            @PathVariable String id,
            @PathVariable String itemId,
            @RequestBody MenuItem req,
            Authentication authentication) {

        Restaurant rest = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + id));

        User user = getAuthenticatedUser(authentication);
        ResponseEntity<?> error = verifyOwnership(user, rest);
        if (error != null) return error;

        MenuItem item = menuItemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Menu item not found: " + itemId));

        if (!id.equals(item.getRestaurantId())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Item does not belong to restaurant: " + id));
        }

        if (req.getName() != null && !req.getName().isBlank()) item.setName(req.getName().trim());
        if (req.getDescription() != null) item.setDescription(req.getDescription());
        if (req.getPrice() != null) item.setPrice(req.getPrice());
        if (req.getCategory() != null) item.setCategory(req.getCategory());
        if (req.getImageUrl() != null) item.setImageUrl(req.getImageUrl());
        item.setVeg(req.isVeg());
        item.setAvailable(req.isAvailable());
        if (req.getCustomizations() != null) item.setCustomizations(req.getCustomizations());

        MenuItem saved = menuItemRepository.save(item);

        if (item.getCategory() != null && !item.getCategory().isBlank()) {
            String cat = item.getCategory().trim();
            if (rest.getCuisineTypes() == null) rest.setCuisineTypes(new ArrayList<>());
            if (rest.getCuisineTypes().stream().noneMatch(c -> c.equalsIgnoreCase(cat))) {
                rest.getCuisineTypes().add(cat);
                restaurantRepository.save(rest);
            }
        }

        return ResponseEntity.ok(saved);
    }

    /**
     * Menu Management: Toggle in-stock availability with strict ownership check.
     */
    @PatchMapping("/{id}/menu/{itemId}/availability")
    public ResponseEntity<?> toggleAvailability(
            @PathVariable String id,
            @PathVariable String itemId,
            @RequestBody(required = false) Map<String, Object> body,
            Authentication authentication) {

        Restaurant rest = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + id));

        User user = getAuthenticatedUser(authentication);
        ResponseEntity<?> error = verifyOwnership(user, rest);
        if (error != null) return error;

        MenuItem item = menuItemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Menu item not found: " + itemId));

        if (body != null && (body.containsKey("isAvailable") || body.containsKey("available"))) {
            Object val = body.containsKey("isAvailable") ? body.get("isAvailable") : body.get("available");
            item.setAvailable(Boolean.TRUE.equals(val));
        } else {
            item.setAvailable(!item.isAvailable());
        }
        MenuItem saved = menuItemRepository.save(item);

        if (item.getCategory() != null && !item.getCategory().isBlank()) {
            String cat = item.getCategory().trim();
            if (rest.getCuisineTypes() == null) rest.setCuisineTypes(new ArrayList<>());
            if (rest.getCuisineTypes().stream().noneMatch(c -> c.equalsIgnoreCase(cat))) {
                rest.getCuisineTypes().add(cat);
                restaurantRepository.save(rest);
            }
        }

        return ResponseEntity.ok(saved);
    }

    /**
     * Menu Management: Delete dish with strict ownership check.
     */
    @DeleteMapping("/{id}/menu/{itemId}")
    public ResponseEntity<?> deleteMenuItem(
            @PathVariable String id,
            @PathVariable String itemId,
            Authentication authentication) {

        Restaurant rest = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + id));

        User user = getAuthenticatedUser(authentication);
        ResponseEntity<?> error = verifyOwnership(user, rest);
        if (error != null) return error;

        menuItemRepository.deleteById(itemId);
        return ResponseEntity.ok(Map.of("message", "Menu item deleted successfully", "id", itemId));
    }

    /**
     * Reviews & Feedback: Get customer reviews with strict ownership check.
     */
    @GetMapping("/{id}/reviews")
    public ResponseEntity<?> getRestaurantReviews(@PathVariable String id, Authentication authentication) {
        Restaurant rest = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + id));

        User user = getAuthenticatedUser(authentication);
        ResponseEntity<?> error = verifyOwnership(user, rest);
        if (error != null) return error;

        return ResponseEntity.ok(reviewRepository.findByRestaurantIdOrderByCreatedAtDesc(id));
    }

    /**
     * Reviews & Feedback: Respond to customer review with strict ownership check.
     */
    @PostMapping("/{id}/reviews/{reviewId}/respond")
    public ResponseEntity<?> respondToReview(
            @PathVariable String id,
            @PathVariable String reviewId,
            @RequestBody Map<String, String> body,
            Authentication authentication) {

        Restaurant rest = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + id));

        User user = getAuthenticatedUser(authentication);
        ResponseEntity<?> error = verifyOwnership(user, rest);
        if (error != null) return error;

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException("Review not found: " + reviewId));

        String responseText = body.getOrDefault("response", "").trim();
        review.setOwnerResponse(responseText);
        review.setOwnerResponseAt(Instant.now());

        Review saved = reviewRepository.save(review);
        return ResponseEntity.ok(saved);
    }

    /**
     * Report an inappropriate or abusive customer review for platform admin investigation.
     */
    @PostMapping("/{id}/reviews/{reviewId}/report")
    public ResponseEntity<?> reportReview(
            @PathVariable String id,
            @PathVariable String reviewId,
            @RequestBody(required = false) Map<String, String> body,
            Authentication authentication) {

        Restaurant rest = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + id));

        User user = getAuthenticatedUser(authentication);
        ResponseEntity<?> error = verifyOwnership(user, rest);
        if (error != null) return error;

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException("Review not found: " + reviewId));

        review.setReported(true);
        Review saved = reviewRepository.save(review);
        return ResponseEntity.ok(Map.of(
                "message", "Review reported to FoodWala administrators for investigation.",
                "review", saved
        ));
    }

    /**
     * Promotions & Offers: Get active promotional campaigns and restaurant offers.
     */
    @GetMapping("/{id}/promotions")
    public ResponseEntity<?> getRestaurantPromotions(@PathVariable String id, Authentication authentication) {
        Restaurant rest = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + id));

        User user = getAuthenticatedUser(authentication);
        ResponseEntity<?> error = verifyOwnership(user, rest);
        if (error != null) return error;

        List<Order> orders = orderRepository.findByRestaurantIdOrderByCreatedAtDesc(id);
        long ordersWithDiscount = orders.stream()
                .filter(o -> o.getPricing() != null && o.getPricing().getDiscount() != null && o.getPricing().getDiscount() > 0)
                .count();

        double totalDiscountGiven = orders.stream()
                .filter(o -> o.getPricing() != null && o.getPricing().getDiscount() != null)
                .mapToDouble(o -> o.getPricing().getDiscount())
                .sum();

        List<Map<String, Object>> platformOffers = List.of(
                Map.of(
                        "code", "WELCOME50",
                        "title", "50% Off First Food Order",
                        "description", "Welcome discount for new diners on FoodWala",
                        "status", "ACTIVE",
                        "discountPercent", 50,
                        "minOrder", 199
                ),
                Map.of(
                        "code", "CRAVINGS",
                        "title", "Flat ₹75 Off",
                        "description", "Weekend and evening meal discount",
                        "status", "ACTIVE",
                        "flatDiscount", 75,
                        "minOrder", 349
                ),
                Map.of(
                        "code", "FREEDELIVERY",
                        "title", "Free Delivery on Orders Above ₹299",
                        "description", "100% Cash on Delivery delivery fee waiver",
                        "status", "ACTIVE",
                        "flatDiscount", 35,
                        "minOrder", 299
                )
        );

        return ResponseEntity.ok(Map.of(
                "restaurantSpecialOffers", rest.getSpecialOffers() != null ? rest.getSpecialOffers() : "Standard Free Delivery on orders above ₹299",
                "platformOffers", platformOffers,
                "ordersWithDiscountCount", ordersWithDiscount,
                "totalDiscountGiven", Math.round(totalDiscountGiven * 100.0) / 100.0
        ));
    }

    /**
     * Promotions & Offers: Update restaurant-specific special offer banner.
     */
    @PutMapping("/{id}/promotions")
    public ResponseEntity<?> updateRestaurantPromotions(
            @PathVariable String id,
            @RequestBody Map<String, String> body,
            Authentication authentication) {

        Restaurant rest = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + id));

        User user = getAuthenticatedUser(authentication);
        ResponseEntity<?> error = verifyOwnership(user, rest);
        if (error != null) return error;

        String offers = body.getOrDefault("specialOffers", "").trim();
        rest.setSpecialOffers(offers);
        rest.setUpdatedAt(Instant.now());
        Restaurant saved = restaurantRepository.save(rest);

        return ResponseEntity.ok(Map.of(
                "message", "Restaurant promotional offer updated successfully!",
                "specialOffers", saved.getSpecialOffers()
        ));
    }

    /**
     * Notifications: Get real-time restaurant operational notifications and announcements.
     */
    @GetMapping("/{id}/notifications")
    public ResponseEntity<?> getRestaurantNotifications(@PathVariable String id, Authentication authentication) {
        Restaurant rest = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + id));

        User user = getAuthenticatedUser(authentication);
        ResponseEntity<?> error = verifyOwnership(user, rest);
        if (error != null) return error;

        List<Order> orders = orderRepository.findByRestaurantIdOrderByCreatedAtDesc(id);
        List<Review> reviews = reviewRepository.findByRestaurantIdOrderByCreatedAtDesc(id);

        List<Map<String, Object>> notifs = new ArrayList<>();

        // 1. Unaccepted orders alert (Real-time from database)
        long newOrders = orders.stream().filter(o -> o.getOrderStatus() == OrderStatus.ORDER_PLACED).count();
        if (newOrders > 0) {
            notifs.add(Map.of(
                    "id", "notif-new-orders",
                    "title", "New Orders Waiting for Acceptance",
                    "message", "You have " + newOrders + " new customer order(s) waiting to be accepted.",
                    "type", "ALERT",
                    "time", "Just now",
                    "read", false
            ));
        }

        // 2. Partner assigned and heading to kitchen
        long partnerAssigned = orders.stream()
                .filter(o -> o.getOrderStatus() == OrderStatus.RESTAURANT_ACCEPTED && o.getDeliveryPartnerName() != null && !o.getDeliveryPartnerName().isBlank())
                .count();
        if (partnerAssigned > 0) {
            notifs.add(Map.of(
                    "id", "notif-partner-assigned",
                    "title", "Delivery Partner Assigned",
                    "message", partnerAssigned + " accepted order(s) have a delivery partner heading to your restaurant for pickup.",
                    "type", "INFO",
                    "time", "Live",
                    "read", false
            ));
        }

        // 3. Orders picked up / out for delivery
        long pickedUpOrders = orders.stream().filter(o -> o.getOrderStatus() == OrderStatus.OUT_FOR_DELIVERY).count();
        if (pickedUpOrders > 0) {
            notifs.add(Map.of(
                    "id", "notif-picked-up",
                    "title", "Food Picked Up by Delivery Partner",
                    "message", pickedUpOrders + " order(s) have been picked up and are out for delivery.",
                    "type", "SUCCESS",
                    "time", "Live",
                    "read", false
            ));
        }

        // 4. Unresolved issue alerts on restaurant orders
        for (Order o : orders) {
            if (o.getIssueReports() != null) {
                for (Order.OrderIssue issue : o.getIssueReports()) {
                    if (!issue.isResolved() && !"RESTAURANT_REJECTED".equalsIgnoreCase(issue.getType())) {
                        notifs.add(Map.of(
                                "id", "notif-rest-issue-" + o.getId() + "-" + issue.getEventKey(),
                                "title", "Order Alert: #" + o.getOrderNumber(),
                                "message", issue.getMessage() != null ? issue.getMessage() : "Attention needed on order",
                                "type", "WARNING",
                                "time", issue.getReportedAt() != null ? issue.getReportedAt().toString() : "Recent",
                                "read", false
                        ));
                    }
                }
            }
        }

        // 3. Latest customer review (Real-time from database)
        if (!reviews.isEmpty()) {
            Review latest = reviews.get(0);
            notifs.add(Map.of(
                    "id", "notif-review-" + latest.getId(),
                    "title", "New Customer Review Received",
                    "message", (latest.getCustomerName() != null ? latest.getCustomerName() : "A customer") +
                            " rated your restaurant " + (latest.getRating() != null ? latest.getRating() : 5) + " stars.",
                    "type", "INFO",
                    "time", latest.getCreatedAt() != null ? latest.getCreatedAt().toString() : "Recent",
                    "read", true
            ));
        }

        return ResponseEntity.ok(notifs);
    }

    /**
     * Restaurant Reports: Deep operational reports for daily, weekly, and monthly performance.
     */
    @GetMapping("/{id}/reports")
    public ResponseEntity<?> getRestaurantReports(@PathVariable String id, Authentication authentication) {
        Restaurant rest = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + id));

        User user = getAuthenticatedUser(authentication);
        ResponseEntity<?> error = verifyOwnership(user, rest);
        if (error != null) return error;

        List<Order> orders = orderRepository.findByRestaurantIdOrderByCreatedAtDesc(id);
        List<Review> reviews = reviewRepository.findByRestaurantIdOrderByCreatedAtDesc(id);

        LocalDate today = LocalDate.now(ZoneId.of("Asia/Kolkata"));

        // Day performance for past 7 days
        List<Map<String, Object>> dailyReports = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            Instant start = d.atStartOfDay(ZoneId.of("Asia/Kolkata")).toInstant();
            Instant end = d.plusDays(1).atStartOfDay(ZoneId.of("Asia/Kolkata")).toInstant();

            List<Order> dayOrders = orders.stream()
                    .filter(o -> o.getCreatedAt() != null && o.getCreatedAt().isAfter(start) && o.getCreatedAt().isBefore(end))
                    .toList();

            long delivered = dayOrders.stream().filter(o -> o.getOrderStatus() == OrderStatus.DELIVERED).count();
            long cancelled = dayOrders.stream().filter(o -> o.getOrderStatus() == OrderStatus.CANCELLED).count();
            double sales = dayOrders.stream()
                    .filter(o -> o.getOrderStatus() == OrderStatus.DELIVERED)
                    .mapToDouble(o -> o.getPricing() != null && o.getPricing().getFinalAmount() != null ? o.getPricing().getFinalAmount() : 0.0)
                    .sum();

            dailyReports.add(Map.of(
                    "date", d.toString(),
                    "dayName", d.getDayOfWeek().toString().substring(0, 3),
                    "totalOrders", dayOrders.size(),
                    "deliveredOrders", delivered,
                    "cancelledOrders", cancelled,
                    "sales", Math.round(sales * 100.0) / 100.0
            ));
        }

        // Dish popularity ranking
        Map<String, Integer> itemCounts = new HashMap<>();
        Map<String, Double> itemSales = new HashMap<>();

        for (Order o : orders) {
            if (o.getItems() != null && o.getOrderStatus() == OrderStatus.DELIVERED) {
                for (Order.OrderItem item : o.getItems()) {
                    if (item.getName() != null) {
                        int q = item.getQuantity() != null ? item.getQuantity() : 1;
                        double p = item.getPrice() != null ? item.getPrice() : 0.0;
                        itemCounts.put(item.getName(), itemCounts.getOrDefault(item.getName(), 0) + q);
                        itemSales.put(item.getName(), itemSales.getOrDefault(item.getName(), 0.0) + (p * q));
                    }
                }
            }
        }

        List<Map<String, Object>> topSellingDishes = itemCounts.entrySet().stream()
                .sorted((a, b) -> b.getValue().compareTo(a.getValue()))
                .limit(10)
                .map(e -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("name", e.getKey());
                    map.put("ordersCount", e.getValue());
                    map.put("totalRevenue", Math.round(itemSales.getOrDefault(e.getKey(), 0.0) * 100.0) / 100.0);
                    return map;
                })
                .toList();

        // Customer Ratings distribution
        Map<Integer, Long> starDistribution = reviews.stream()
                .filter(r -> r.getRating() != null)
                .collect(Collectors.groupingBy(Review::getRating, Collectors.counting()));

        return ResponseEntity.ok(Map.of(
                "dailyReports", dailyReports,
                "topSellingDishes", topSellingDishes,
                "starDistribution", starDistribution,
                "totalReviews", reviews.size(),
                "averageRating", rest.getRating() != null ? rest.getRating() : 4.5
        ));
    }

    /**
     * Claim an unclaimed imported restaurant by a registered Restaurant Partner.
     */
    @PostMapping("/{id}/claim")
    public ResponseEntity<?> claimRestaurant(
            @PathVariable String id,
            @RequestBody(required = false) Map<String, String> body,
            Authentication authentication) {

        User user = getAuthenticatedUser(authentication);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Authentication required. Please sign in as a restaurant partner."));
        }

        if (user.getRole() != Role.ROLE_RESTAURANT && user.getRole() != Role.ROLE_ADMIN) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Only accounts with ROLE_RESTAURANT can claim a restaurant listing."));
        }

        Restaurant restaurant = restaurantRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Restaurant not found: " + id));

        // Prevent duplicate claims or claiming already owned restaurants
        if (restaurant.getApprovalStatus() == ApprovalStatus.APPROVED && restaurant.getOwnerId() != null) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "This restaurant has already been claimed and verified by its registered owner."));
        }

        // Link the restaurant to the member account
        restaurant.setOwnerId(user.getId());
        restaurant.setOwnerMemberId(user.getId());
        restaurant.setApprovalStatus(ApprovalStatus.CLAIM_PENDING);

        String businessProof = body != null ? body.get("businessProof") : null;
        if (businessProof != null) {
            restaurant.setFssaiNumber(businessProof);
        }

        Restaurant updated = restaurantRepository.save(restaurant);
        return ResponseEntity.ok(Map.of(
                "message", "Claim submitted successfully for '" + restaurant.getName() + "'. Listing status updated to CLAIM_PENDING.",
                "restaurant", updated
        ));
    }
}
