package com.example.backend.service;
import com.example.backend.entity.Department;
import com.example.backend.repository.DepartmentRepo;
import com.example.backend.logging.BusinessAuditLogger;
import java.util.*;

import org.springframework.stereotype.Service;

@Service
public class departmentService {
     DepartmentRepo dr;
      private final BusinessAuditLogger auditLogger;
      departmentService(DepartmentRepo dr, BusinessAuditLogger auditLogger){
        this.dr=dr;
        this.auditLogger=auditLogger;
      }

      public Department addDepartment(Department d){
        Department savedDepartment = dr.save(d);
        auditLogger.log("created department with ID: " + savedDepartment.getDepartmentId());
        return savedDepartment;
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
                Department updatedDepartment = dr.save(existingDepartment);
                auditLogger.log("updated department with ID: " + id);
                return Optional.of(updatedDepartment);
              }
              else{
                return Optional.empty();
              }
             
      }

      public void deleteDepartment(long id){
        dr.deleteById(id);
        auditLogger.log("deleted department with ID: " + id);
      }

}
