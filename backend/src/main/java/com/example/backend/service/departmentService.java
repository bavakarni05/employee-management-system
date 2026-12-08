package com.example.backend.service;
import com.example.backend.entity.Department;
import com.example.backend.repository.DepartmentRepo;
import java.util.*;

import org.springframework.stereotype.Service;

@Service
public class departmentService {
     DepartmentRepo dr;
      departmentService(DepartmentRepo dr){
        this.dr=dr;
      }

      public Department addDepartment(Department d){
        dr.save(d);
        return d;
      }
       
      public Department getDepartmentById(long id){
        return dr.findById(id).orElse(null);
      }

      public List<Department> getAllDepartments(){
        return dr.findAll();
      }

      public Optional<Department> updateDepartment(long id,Department d){
              Optional<Department> dept=dr.findById(id);
              if(dept.isPresent()){
                
                Department existingDepartment=dept.get();
                existingDepartment.setDepartmentName(d.getDepartmentName());
                dr.save(existingDepartment);
                return Optional.of(existingDepartment);
              }
              else{
                return Optional.empty();
              }
             
      }

      public void deleteDepartment(long id){
        dr.deleteById(id);
      }

}
