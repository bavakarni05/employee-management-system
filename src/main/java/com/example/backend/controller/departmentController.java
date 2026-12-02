package com.example.backend.controller;

import org.springframework.web.bind.annotation.*;

import java.util.*;
import com.example.backend.entity.Department;
import com.example.backend.service.departmentService;
import jakarta.validation.Valid;

@RestController 
@RequestMapping("/api/department")
public class departmentController {
        
        departmentService ds;
        public departmentController(departmentService ds){
            this.ds=ds;
        }

        @PostMapping("/add")
        public Department addDepartment(@Valid @RequestBody Department d){
            return ds.addDepartment(d);
        }

        @GetMapping("/get")
        public List<Department> getDepartment(){
            return ds.getAllDepartments();
        }

        @GetMapping("/get/{id}")
        public Department getDepartmentById(@PathVariable long id){
            return ds.getDepartmentById(id);
        }

        @PutMapping("/update/{id}")
        public Optional<Department> updateDepartment(@PathVariable long id,@Valid @RequestBody Department d){
            if(ds.getDepartmentById(id)!=null){
                return ds.updateDepartment(id,d);
            }
            return Optional.empty();
        }

        @DeleteMapping("/delete/{id}")
        public void deleteDepartment(@PathVariable long id){
            ds.deleteDepartment(id);
        }
         
}
