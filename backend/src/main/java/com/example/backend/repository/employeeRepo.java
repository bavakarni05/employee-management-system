package com.example.backend.repository;
import com.example.backend.entity.Employee;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.*;
public interface employeeRepo extends JpaRepository<Employee,Long>{
    @Query("SELECT e FROM Employee e WHERE e.dept.departmentName = :dept")
    List<Employee> findEmployeesByDepartment(@Param("dept") String dept);
    List<Employee> findByProject_ProjectId(Long projectId);
    Optional<Employee> findByUser_Username(String username);
          
}
