
package com.example.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.backend.entity.Bench;
import com.example.backend.repository.BenchRepo;

@Service
public class benchService {

    private final BenchRepo br;

    public benchService(BenchRepo br) {
        this.br = br;
    }

    // Get all employees on Bench
    public List<Bench> getAllBenchEmployees() {
        return br.findAll();
    }

    // Get Bench details by Employee ID
    public Bench getBenchByEmployeeId(Long employeeId) {

        return br.findByEmployee_Id(employeeId)
                .orElseThrow(() ->
                        new RuntimeException("Employee is not on Bench"));
    }
}
