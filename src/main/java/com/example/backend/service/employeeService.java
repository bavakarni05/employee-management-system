
package com.example.backend.service;

import com.example.backend.repository.employeeRepo;
import com.example.backend.repository.DepartmentRepo;
import com.example.backend.repository.userRepo;

import com.example.backend.entity.Employee;
import com.example.backend.entity.Department;
import com.example.backend.entity.User;
import com.example.backend.entity.Role;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.*;
import org.springframework.data.domain.*;

@Service
public class employeeService {

    private final employeeRepo er;
    private final DepartmentRepo dr;
    private final userRepo ur;
    private final PasswordEncoder pe;

    public employeeService(
            employeeRepo er,
            DepartmentRepo dr,
            userRepo ur,
            PasswordEncoder pe) {

        this.er = er;
        this.dr = dr;
        this.ur = ur;
        this.pe = pe;
    }

    @Transactional
    public Employee addEmployee(
            Employee e,
            long departmentId,
            String username,
            String password) {

    
        if (ur.findByUsername(username).isPresent()) {
            throw new RuntimeException("Username already exists");
        }

  
        Department dept = dr.findById(departmentId)
                .orElseThrow(() ->
                        new RuntimeException("Department not found"));


        User user = new User(
                username,
                pe.encode(password),
                Role.EMPLOYEE
        );

     
        e.setDept(dept);
        e.setUser(user);
        user.setEmployee(e);


        ur.save(user);

    
        return er.save(e);
    }

    public List<Employee> getAllEmployee() {
        return er.findAll();
    }

    public Employee getEmployeeById(long id) {
        return er.findById(id).orElse(null);
    }

    public List<Employee> getEmployeeByDepartment(String dept) {
        return er.findEmployeesByDepartment(dept);
    }

    public Page<Employee> getEmployeesByPage(int page, int size) {
        Pageable p = PageRequest.of(page, size);
        return er.findAll(p);
    }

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

            return Optional.of(existingEmployee);
        }

        return Optional.empty();
    }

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
}
