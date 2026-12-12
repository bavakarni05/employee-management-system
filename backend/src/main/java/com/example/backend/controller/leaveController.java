
package com.example.backend.controller;

import com.example.backend.entity.LeaveRequest;
import com.example.backend.service.leaveService;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;

import java.util.List;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/leave")
public class leaveController {

    private final leaveService ls;

    public leaveController(leaveService ls) {
        this.ls = ls;
    }

    
    @PostMapping("/apply")
    public LeaveRequest applyLeave(
            @Valid @RequestBody LeaveRequest request,
            Authentication authentication) {

        String username = authentication.getName();

        return ls.applyLeave(username, request);
    }

    
    @GetMapping("/my-requests")
    public List<LeaveRequest> getMyLeaves(Authentication authentication) {

        String username = authentication.getName();

        return ls.getMyLeaves(username);
    }

    
    @PutMapping("/cancel/{id}")
    public LeaveRequest cancelLeave(
            @PathVariable Long id,
            Authentication authentication) {

        String username = authentication.getName();

        return ls.cancelLeave(id, username);
    }

    
    @GetMapping("/all")
    public List<LeaveRequest> getAllLeaves() {
        return ls.getAllLeaves();
    }

    
    @GetMapping("/pending")
    public List<LeaveRequest> getPendingLeaves() {
        return ls.getPendingLeaves();
    }

    
    @PutMapping("/approve/{id}")
    public LeaveRequest approveLeave(
            @PathVariable Long id,
            @RequestParam(required = false) String remark) {

        return ls.approveLeave(id, remark);
    }

    
    @PutMapping("/reject/{id}")
    public LeaveRequest rejectLeave(
            @PathVariable Long id,
            @RequestParam String remark) {

        return ls.rejectLeave(id, remark);
    }
}

