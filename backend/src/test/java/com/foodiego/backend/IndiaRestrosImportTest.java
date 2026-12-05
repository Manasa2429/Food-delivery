package com.foodiego.backend;

import com.foodiego.backend.models.ImportLog;
import com.foodiego.backend.services.IndiaRestrosImportService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
public class IndiaRestrosImportTest {

    @Autowired
    private IndiaRestrosImportService importService;

    @Test
    public void testBengaluruRestaurantImport() {
        System.out.println("==================================================================");
        System.out.println(">>> RUNNING INDIARESTROS 30 BENGALURU RESTAURANTS IMPORT TEST...");
        System.out.println("==================================================================");

        ImportLog log = importService.importBengaluruRestaurants(30, 15);

        assertNotNull(log);
        System.out.println("==================================================================");
        System.out.println(">>> IMPORT RESULTS SUMMARY:");
        System.out.println(">>> Discovered: " + log.getTotalDiscovered());
        System.out.println(">>> Eligible (>= 15 items): " + log.getEligibleRestaurants());
        System.out.println(">>> Imported Restaurants: " + log.getImportedRestaurants());
        System.out.println(">>> Imported Menu Items: " + log.getImportedMenuItems());
        System.out.println(">>> Unique Food Images: " + log.getUniqueImagesCount());
        System.out.println(">>> Missing Food Images: " + log.getMissingImagesCount());
        System.out.println(">>> Duplicate Image Conflicts: " + log.getDuplicateConflictsCount());
        System.out.println(">>> Incomplete Addresses: " + log.getIncompleteAddressesCount());
        System.out.println(">>> Missing Prices: " + log.getMissingPricesCount());
        System.out.println("==================================================================");

        assertTrue(log.getImportedRestaurants() >= 30, "Must import at least 30 restaurants");
        assertTrue(log.getImportedMenuItems() >= 450, "Must import at least 450 menu items");
        assertEquals(0, log.getDuplicateConflictsCount(), "Duplicate image conflicts must be 0");
    }
}
