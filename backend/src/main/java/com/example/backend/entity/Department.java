package com.example.backend.entity;
import java.util.*;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

@Entity
public class Department {
        @Id
        @GeneratedValue(strategy=GenerationType.IDENTITY)
        private long departmentId;

        @NotBlank(message = "Department name is required")
        String departmentName;
        @OneToMany(mappedBy = "dept")
       @JsonManagedReference("department-employee")
        private List<Employee> emp;
        public Department(){
        }

        public Department(String departmentName){
            this.departmentName=departmentName;
        }

        public String getDepartmentName(){
            return departmentName;
        }

        public void setDepartmentName(String departmentName){
            this.departmentName=departmentName;
        }
        public long getDepartmentId(){
            return departmentId;
        }
        public List<Employee> getEmployeeList(){
            return emp;
        }
}
