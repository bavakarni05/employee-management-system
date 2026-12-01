package com.example.backend.repository;
import com.example.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
    public interface userRepo extends JpaRepository<User,Long>{
        Optional<User> findByUsername(String username);
    }

