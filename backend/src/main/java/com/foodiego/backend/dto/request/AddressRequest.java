package com.foodiego.backend.dto.request;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AddressRequest {
    private String id;

    @JsonAlias({"type", "addressType"})
    private String label; // HOME, WORK, OTHER

    @NotBlank(message = "Street address is required")
    private String street;

    private String city;
    private String state;

    @JsonAlias({"postalCode", "pincode"})
    private String zipCode;

    private Double latitude;
    private Double longitude;

    @JsonProperty("isDefault")
    @JsonAlias({"default"})
    private boolean isDefault;

    public void setType(String type) {
        if (this.label == null || this.label.isBlank()) {
            this.label = type;
        }
    }

    public void setPostalCode(String postalCode) {
        if (this.zipCode == null || this.zipCode.isBlank()) {
            this.zipCode = postalCode;
        }
    }
}
