package com.foodiego.backend.models;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Address {
    private String id;

    @JsonAlias({"type", "addressType"})
    private String label; // HOME, WORK, OTHER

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

    public String getType() {
        return label;
    }

    public void setType(String type) {
        if (this.label == null || this.label.isBlank()) {
            this.label = type;
        }
    }

    public String getPostalCode() {
        return zipCode;
    }

    public void setPostalCode(String postalCode) {
        if (this.zipCode == null || this.zipCode.isBlank()) {
            this.zipCode = postalCode;
        }
    }
}
