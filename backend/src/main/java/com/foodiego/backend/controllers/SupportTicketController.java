package com.foodiego.backend.controllers;

import com.foodiego.backend.models.SupportTicket;
import com.foodiego.backend.services.SupportTicketService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/support")
public class SupportTicketController {

    @Autowired
    private SupportTicketService supportTicketService;

    @PostMapping("/tickets")
    public ResponseEntity<SupportTicket> createTicket(
            Authentication authentication,
            @RequestBody SupportTicket ticket) {
        SupportTicket created = supportTicketService.createTicket(authentication.getName(), ticket);
        return ResponseEntity.ok(created);
    }

    @GetMapping("/tickets/my-tickets")
    public ResponseEntity<List<SupportTicket>> getMyTickets(Authentication authentication) {
        List<SupportTicket> list = supportTicketService.getMyTickets(authentication.getName());
        return ResponseEntity.ok(list);
    }
}
