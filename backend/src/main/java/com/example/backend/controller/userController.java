package com.example.backend.controller;

import org.springframework.web.bind.annotation.*;

import com.example.backend.DTO.AdminCreateRequest;
import com.example.backend.service.userService;
import com.example.backend.entity.Role;

import org.springframework.http.ResponseEntity;

@RestController
@RequestMapping("/api/admin")
public class userController {

    private final userService us;

    public userController(userService us) {
        this.us = us;
    }

    @PostMapping("/create")
    public ResponseEntity<String> createAdmin(@RequestBody AdminCreateRequest request) {
        us.createAdmin(request.getUsername(), request.getPassword(), Role.ADMIN);
        return ResponseEntity.ok("Admin created successfully");
    }

    @PostMapping("/delete")
    public ResponseEntity<String> deleteAdmin(@RequestParam String username) {
        us.deleteAdmin(username);
        return ResponseEntity.ok("Admin deleted successfully");
    }
}
