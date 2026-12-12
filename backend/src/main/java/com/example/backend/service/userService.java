package com.example.backend.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.example.backend.repository.userRepo;
import com.example.backend.entity.User;
import com.example.backend.entity.Role;

@Service
public class userService {

    private final userRepo ur;
    private final PasswordEncoder pe;

    public userService(userRepo ur,PasswordEncoder pe) {
        this.ur = ur;
        this.pe = pe;
    }

    public void createAdmin(String username, String password, Role role) {
        User user = new User(username, pe.encode(password), role);
        ur.save(user);
    }

    public void deleteAdmin(String username) {
        User user = ur.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Admin not found"));
        ur.delete(user);
    }
}
