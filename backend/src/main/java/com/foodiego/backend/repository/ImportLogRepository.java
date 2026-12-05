package com.foodiego.backend.repository;

import com.foodiego.backend.models.ImportLog;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ImportLogRepository extends MongoRepository<ImportLog, String> {
    List<ImportLog> findTop10ByOrderByCreatedAtDesc();
}
