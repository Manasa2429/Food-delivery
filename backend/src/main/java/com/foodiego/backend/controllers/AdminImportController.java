package com.foodiego.backend.controllers;

import com.foodiego.backend.models.ImportLog;
import com.foodiego.backend.services.IndiaRestrosImportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/admin/import")
public class AdminImportController {

    @Autowired
    private IndiaRestrosImportService importService;

    @PostMapping("/indiarestros")
    public ResponseEntity<ImportLog> runImport(
            @RequestParam(defaultValue = "30") int targetRestaurants,
            @RequestParam(defaultValue = "15") int minItems) {
        ImportLog log = importService.importBengaluruRestaurants(targetRestaurants, minItems);
        return ResponseEntity.ok(log);
    }

    @GetMapping("/logs")
    public ResponseEntity<List<ImportLog>> getLogs() {
        return ResponseEntity.ok(importService.getRecentLogs());
    }
}
