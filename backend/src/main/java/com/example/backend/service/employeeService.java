
package com.example.backend.service;

import com.example.backend.repository.employeeRepo;
import com.example.backend.repository.DepartmentRepo;
import com.example.backend.repository.userRepo;
import com.example.backend.repository.ProjectRepo;
import com.example.backend.repository.BenchRepo;

import com.example.backend.entity.Employee;
import com.example.backend.entity.Department;
import com.example.backend.entity.User;
import com.example.backend.entity.Role;
import com.example.backend.entity.Project;
import com.example.backend.entity.Bench;
import com.example.backend.logging.BusinessAuditLogger;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.*;
import java.time.LocalDate;

import org.springframework.data.domain.*;

@Service
public class employeeService {

    private final employeeRepo er;
    private final DepartmentRepo dr;
    private final userRepo ur;
    private final ProjectRepo pr;
    private final BenchRepo br;
    private final PasswordEncoder pe;
    private final BusinessAuditLogger auditLogger;

    public employeeService(
            employeeRepo er,
            DepartmentRepo dr,
            userRepo ur,
            ProjectRepo pr,
            BenchRepo br,
            PasswordEncoder pe,
            BusinessAuditLogger auditLogger) {

        this.er = er;
        this.dr = dr;
        this.ur = ur;
        this.pe = pe;

        this.pr = pr;
        this.br = br;
        this.auditLogger = auditLogger;
    }

    // ADD EMPLOYEE WITH PROJECT OR BENCH ALLOCATION
    @Transactional
    public Employee addEmployee(
            Employee e,
            long departmentId,
            String username,
            String password,
            String allocationType,
            Long projectId) {

        if (ur.findByUsername(username).isPresent()) {
            throw new RuntimeException("Username already exists");
        }

        Department dept = dr.findById(departmentId)
                .orElseThrow(() ->
                        new RuntimeException("Department not found"));

        if (allocationType == null) {
            throw new RuntimeException("Allocation type is required");
        }

        String type = allocationType.trim().toUpperCase();

        Project project = null;

        if (type.equals("PROJECT")) {

            if (projectId == null) {
                throw new RuntimeException(
                        "Project ID is required for project allocation");
            }

            project = pr.findById(projectId)
                    .orElseThrow(() ->
                            new RuntimeException("Project not found"));

            e.setProject(project);

        } else if (type.equals("BENCH")) {

            if (projectId != null) {
                throw new RuntimeException(
                        "Project ID must be empty for bench allocation");
            }

            e.setProject(null);

        } else {
            throw new RuntimeException(
                    "Invalid allocation type. Use PROJECT or BENCH");
        }

        User user = new User(
                username,
                pe.encode(password),
                Role.EMPLOYEE
        );

        e.setDept(dept);
        e.setUser(user);
        user.setEmployee(e);

        ur.save(user);

        Employee savedEmployee = er.save(e);

        if (type.equals("BENCH")) {

            Bench bench = new Bench(
                    savedEmployee,
                    LocalDate.now(),
                    "ON_BENCH"
            );

            br.save(bench);
        }

        auditLogger.log("created employee with ID: " + savedEmployee.getId());
        return savedEmployee;
    }

    // GET ALL EMPLOYEES
    public List<Employee> getAllEmployee() {
        return er.findAll();
    }

    // GET EMPLOYEE BY ID
    public Employee getEmployeeById(long id) {
        return er.findById(id).orElse(null);
    }

    // GET EMPLOYEES BY DEPARTMENT
    public List<Employee> getEmployeeByDepartment(String dept) {
        return er.findEmployeesByDepartment(dept);
    }

    // GET EMPLOYEES BY PROJECT
    public List<Employee> getEmployeesByProjectId(Long projectId) {
        return er.findByProject_ProjectId(projectId);
    }

    // PAGINATION
    public Page<Employee> getEmployeesByPage(int page, int size) {
        Pageable p = PageRequest.of(page, size);
        return er.findAll(p);
    }

    // UPDATE EMPLOYEE
    public Optional<Employee> updateEmployee(
            long id, Employee e, long departmentId) {

        Optional<Employee> emp = er.findById(id);

        if (emp.isPresent()) {

            Employee existingEmployee = emp.get();

            Department dept = dr.findById(departmentId)
                    .orElseThrow(() ->
                            new RuntimeException("Department not found"));

            existingEmployee.setName(e.getName());
            existingEmployee.setEmail(e.getEmail());
            existingEmployee.setDept(dept);

            er.save(existingEmployee);
            auditLogger.log("updated employee with ID: " + id);

            return Optional.of(existingEmployee);
        }

        return Optional.empty();
    }

    // DELETE EMPLOYEE
    @Transactional
    public void deleteEmployee(long id) {

        Employee employee = er.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Employee not found"));

        Optional<Bench> bench = br.findByEmployee_Id(id);

        bench.ifPresent(br::delete);

        er.delete(employee);
        auditLogger.log("deleted employee with ID: " + id);
    }

    public Employee getMyProfile(String username) {

    return er.findByUser_Username(username)
            .orElseThrow(() ->
                    new RuntimeException("Employee profile not found"));
}

    @Transactional
    public void changePassword(
            String username,
            String currentPassword,
            String newPassword) {

        User user = ur.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!pe.matches(currentPassword, user.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }

        user.setPassword(pe.encode(newPassword));
        ur.save(user);
        auditLogger.log("changed password for own account");
    }



    @Transactional
    public Employee updateEmployeeAllocation(
            Long employeeId,
            String allocationType,
            Long projectId) {

        Employee employee = er.findById(employeeId)
                .orElseThrow(() ->
                        new RuntimeException("Employee not found"));

        if (allocationType == null) {
            throw new RuntimeException("Allocation type is required");
        }

        String type = allocationType.trim().toUpperCase();

        if (type.equals("PROJECT")) {

            if (projectId == null) {
                throw new RuntimeException(
                        "Project ID is required");
            }

            Project project = pr.findById(projectId)
                    .orElseThrow(() ->
                            new RuntimeException("Project not found"));

            // Remove existing Bench record if present
            br.findByEmployee_Id(employeeId)
                    .ifPresent(br::delete);

            employee.setProject(project);

        } else if (type.equals("BENCH")) {

            if (projectId != null) {
                throw new RuntimeException(
                        "Project ID must be empty for Bench allocation");
            }

            // Remove project assignment
            employee.setProject(null);

            // Create Bench record if it does not already exist
            if (!br.existsByEmployee_Id(employeeId)) {

                Bench bench = new Bench(
                        employee,
                        LocalDate.now(),
                        "ON_BENCH"
                );

                br.save(bench);
            }

        } else {
            throw new RuntimeException(
                    "Invalid allocation type. Use PROJECT or BENCH");
        }

        Employee updatedEmployee = er.save(employee);
        auditLogger.log("updated allocation for employee with ID: " + employeeId);
        return updatedEmployee;
    }

}
