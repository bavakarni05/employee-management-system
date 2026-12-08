
package com.example.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "bench")
public class Bench {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long benchId;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "employee_id", nullable = false, unique = true)
    private Employee employee;

    private LocalDate benchDate;

    @Column(nullable = false)
    private String status;

    public Bench() {
    }

    public Bench(Employee employee, LocalDate benchDate, String status) {
        this.employee = employee;
        this.benchDate = benchDate;
        this.status = status;
    }

    public Long getBenchId() {
        return benchId;
    }

    public Employee getEmployee() {
        return employee;
    }

    public void setEmployee(Employee employee) {
        this.employee = employee;
    }

    public LocalDate getBenchDate() {
        return benchDate;
    }

    public void setBenchDate(LocalDate benchDate) {
        this.benchDate = benchDate;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
