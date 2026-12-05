package com.foodiego.backend.dto.response;

import com.foodiego.backend.models.MenuItem;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RestaurantDetailResponse {
    private RestaurantResponse restaurant;
    private Map<String, List<MenuItem>> categorizedMenu;
    private List<MenuItem> allMenuItems;
}
