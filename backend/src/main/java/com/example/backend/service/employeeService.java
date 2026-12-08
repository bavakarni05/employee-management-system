
package com.example.backend.service;

import com.example.backend.repository.employeeRepo;
import com.example.backend.repository.DepartmentRepo;
import com.example.backend.repository.userRepo;
<<<<<<< HEAD
=======
import com.example.backend.repository.ProjectRepo;
import com.example.backend.repository.BenchRepo;
>>>>>>> krishna-feature

import com.example.backend.entity.Employee;
import com.example.backend.entity.Department;
import com.example.backend.entity.User;
import com.example.backend.entity.Role;
<<<<<<< HEAD
=======
import com.example.backend.entity.Project;
import com.example.backend.entity.Bench;
>>>>>>> krishna-feature

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.*;
<<<<<<< HEAD
=======
import java.time.LocalDate;

>>>>>>> krishna-feature
import org.springframework.data.domain.*;

@Service
public class employeeService {

    private final employeeRepo er;
    private final DepartmentRepo dr;
    private final userRepo ur;
<<<<<<< HEAD
=======
    private final ProjectRepo pr;
    private final BenchRepo br;
>>>>>>> krishna-feature
    private final PasswordEncoder pe;

    public employeeService(
            employeeRepo er,
            DepartmentRepo dr,
            userRepo ur,
<<<<<<< HEAD
=======
            ProjectRepo pr,
            BenchRepo br,
>>>>>>> krishna-feature
            PasswordEncoder pe) {

        this.er = er;
        this.dr = dr;
        this.ur = ur;
<<<<<<< HEAD
        this.pe = pe;
    }

=======
        this.pr = pr;
        this.br = br;
        this.pe = pe;
    }

    // ADD EMPLOYEE WITH PROJECT OR BENCH ALLOCATION
>>>>>>> krishna-feature
    @Transactional
    public Employee addEmployee(
            Employee e,
            long departmentId,
            String username,
<<<<<<< HEAD
            String password) {

    
=======
            String password,
            String allocationType,
            Long projectId) {

>>>>>>> krishna-feature
        if (ur.findByUsername(username).isPresent()) {
            throw new RuntimeException("Username already exists");
        }

<<<<<<< HEAD
  
=======
>>>>>>> krishna-feature
        Department dept = dr.findById(departmentId)
                .orElseThrow(() ->
                        new RuntimeException("Department not found"));

<<<<<<< HEAD
=======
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
>>>>>>> krishna-feature

        User user = new User(
                username,
                pe.encode(password),
                Role.EMPLOYEE
        );

<<<<<<< HEAD
     
=======
>>>>>>> krishna-feature
        e.setDept(dept);
        e.setUser(user);
        user.setEmployee(e);

<<<<<<< HEAD

        ur.save(user);

    
        return er.save(e);
    }

=======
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

        return savedEmployee;
    }

    // GET ALL EMPLOYEES
>>>>>>> krishna-feature
    public List<Employee> getAllEmployee() {
        return er.findAll();
    }

<<<<<<< HEAD
=======
    // GET EMPLOYEE BY ID
>>>>>>> krishna-feature
    public Employee getEmployeeById(long id) {
        return er.findById(id).orElse(null);
    }

<<<<<<< HEAD
=======
    // GET EMPLOYEES BY DEPARTMENT
>>>>>>> krishna-feature
    public List<Employee> getEmployeeByDepartment(String dept) {
        return er.findEmployeesByDepartment(dept);
    }

<<<<<<< HEAD
=======
    // PAGINATION
>>>>>>> krishna-feature
    public Page<Employee> getEmployeesByPage(int page, int size) {
        Pageable p = PageRequest.of(page, size);
        return er.findAll(p);
    }

<<<<<<< HEAD
=======
    // UPDATE EMPLOYEE
>>>>>>> krishna-feature
    public Optional<Employee> updateEmployee(
            long id, Employee e, long departmentId) {

        Optional<Employee> emp = er.findById(id);

        if (emp.isPresent()) {
<<<<<<< HEAD
=======

>>>>>>> krishna-feature
            Employee existingEmployee = emp.get();

            Department dept = dr.findById(departmentId)
                    .orElseThrow(() ->
                            new RuntimeException("Department not found"));

            existingEmployee.setName(e.getName());
            existingEmployee.setEmail(e.getEmail());
            existingEmployee.setDept(dept);

            er.save(existingEmployee);

            return Optional.of(existingEmployee);
        }

        return Optional.empty();
    }

<<<<<<< HEAD
    public void deleteEmployee(long id) {
        er.deleteById(id);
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
    }
=======
    // DELETE EMPLOYEE
    @Transactional
    public void deleteEmployee(long id) {

        Employee employee = er.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Employee not found"));

        Optional<Bench> bench = br.findByEmployee_Id(id);

        bench.ifPresent(br::delete);

        er.delete(employee);
    }

    // EMPLOYEE PROFILE
    public Employee getMyProfile(String username) {

        return er.findByUser_Username(username)
                .orElseThrow(() ->
                        new RuntimeException("Employee profile not found"));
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

        return er.save(employee);
    }

>>>>>>> krishna-feature
}
