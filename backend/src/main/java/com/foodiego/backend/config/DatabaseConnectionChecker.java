package com.foodiego.backend.config;

import org.bson.Document;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Component;

@Component
public class DatabaseConnectionChecker implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DatabaseConnectionChecker.class);

    @Autowired
    private MongoTemplate mongoTemplate;

    @Override
    public void run(String... args) {
        System.out.println("\n-----------------------------------------------------------");
        System.out.println("Checking MongoDB connection...");
        try {
            Document pingResult = mongoTemplate.getDb().runCommand(new Document("ping", 1));
            System.out.println(">>> SUCCESS: Connected to MongoDB successfully! <<<");
            System.out.println("Ping Response: " + pingResult.toJson());
            System.out.println("Active Database: " + mongoTemplate.getDb().getName());
            System.out.println("-----------------------------------------------------------\n");
        } catch (Exception e) {
            System.err.println(">>> ERROR: Could not connect to MongoDB Atlas! <<<");
            System.err.println("Reason: " + e.getMessage());
            System.err.println("\nTroubleshooting tips for MongoDB Atlas:");
            System.err.println(" 1. IP Whitelist: In MongoDB Atlas -> Network Access, ensure your IP or '0.0.0.0/0' is allowed.");
            System.err.println(" 2. Database User: Ensure the username and password in your URI are correct.");
            System.err.println(" 3. Special Characters: If your password has special characters like @, #, %, URL-encode them.");
            System.err.println("-----------------------------------------------------------\n");
        }
    }
}
