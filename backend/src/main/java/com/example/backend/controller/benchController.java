
package com.example.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.example.backend.entity.Bench;
import com.example.backend.service.benchService;

@RestController
@RequestMapping("/api/bench")
public class benchController {

    private final benchService bs;

    public benchController(benchService bs) {
        this.bs = bs;
    }

    // Get all employees on Bench
    @GetMapping("/all")
    public List<Bench> getAllBenchEmployees() {
        return bs.getAllBenchEmployees();
    }

    // Get Bench details by Employee ID
    @GetMapping("/employee/{employeeId}")
    public Bench getBenchByEmployeeId(
            @PathVariable Long employeeId) {

        return bs.getBenchByEmployeeId(employeeId);
    }
}
