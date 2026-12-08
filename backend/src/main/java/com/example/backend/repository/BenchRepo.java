
package com.example.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.backend.entity.Bench;

import java.util.Optional;
import java.util.List;

public interface BenchRepo extends JpaRepository<Bench, Long> {

    Optional<Bench> findByEmployee_Id(Long employeeId);

    boolean existsByEmployee_Id(Long employeeId);

    List<Bench> findAll();

}
