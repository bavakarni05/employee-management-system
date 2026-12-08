
package com.example.backend.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import com.example.backend.entity.Employee;
import com.example.backend.DTO.EmployeeCreateRequest;
import com.example.backend.DTO.ChangePasswordRequest;
import com.example.backend.service.employeeService;
import com.example.backend.DTO.EmployeeAllocationRequest;

import java.util.*;
import org.springframework.data.domain.*;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/employee")
public class employeeController {

    private final employeeService es;

    public employeeController(employeeService es) {
        this.es = es;
    }

    // Create employee along with login credentials
    @PostMapping("/add")
<<<<<<< HEAD:src/main/java/com/example/backend/controller/employeeController.java
    public Employee addEmployee(
            @Valid @RequestBody EmployeeCreateRequest request) {
=======
    public Employee addEmployee(@RequestBody EmployeeCreateRequest request) {
>>>>>>> eaac18f5c98b5eb663ed7aaef91f480a4268dca5:backend/src/main/java/com/example/backend/controller/employeeController.java

        Employee employee = new Employee();

        employee.setName(request.getName());
        employee.setEmail(request.getEmail());

        return es.addEmployee(
                employee,
                request.getDepartmentId(),
                request.getUsername(),
                request.getPassword(),
                request.getAllocationType(),
                request.getProjectId()
        );
    }

    // Update employee project or bench allocation
    @PutMapping("/allocation/{employeeId}")
    public Employee updateEmployeeAllocation(
            @PathVariable Long employeeId,
            @RequestBody EmployeeAllocationRequest request) {

        return es.updateEmployeeAllocation(
                employeeId,
                request.getAllocationType(),
                request.getProjectId()
        );
    }


    @GetMapping("/getting")
    public List<Employee> getEmployee() {
        return es.getAllEmployee();
    }

    @GetMapping("/get/{id}")
    public Employee getEmployeebyId(@PathVariable Long id) {
        return es.getEmployeeById(id);
    }

    @PutMapping("/update/{id}")
    public Optional<Employee> updateEmployee(
            @PathVariable long id,
            @Valid @RequestBody Employee e,
            @RequestParam long departmentId) {

        return es.updateEmployee(id, e, departmentId);
    }

    @DeleteMapping("/delete/{id}")
    public void deleteEmployee(@PathVariable long id) {
        es.deleteEmployee(id);
    }

    @GetMapping("/get/department/{dept}")
    public List<Employee> getEmployeeByDepartment(
            @PathVariable String dept) {

        return es.getEmployeeByDepartment(dept);
    }

    @GetMapping("/page")
    public Page<Employee> getEmployeesByPage(
            @RequestParam int page,
            @RequestParam int size) {

        return es.getEmployeesByPage(page, size);
    }

    @GetMapping("/my-profile")
public Employee getMyProfile(Authentication authentication) {

    String username = authentication.getName();

    return es.getMyProfile(username);
}

    @PostMapping("/change-password")
    public void changePassword(
            Authentication authentication,
            @Valid @RequestBody ChangePasswordRequest request) {

        es.changePassword(
                authentication.getName(),
                request.getCurrentPassword(),
                request.getNewPassword());
    }

}
