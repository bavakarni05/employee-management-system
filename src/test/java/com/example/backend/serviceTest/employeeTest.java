package com.example.backend.serviceTest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import com.example.backend.service.employeeService;
import com.example.backend.repository.DepartmentRepo;
import com.example.backend.repository.employeeRepo;
import com.example.backend.repository.userRepo;
import com.example.backend.entity.Department;
import com.example.backend.entity.Employee;
import org.springframework.security.crypto.password.PasswordEncoder;
import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;
import java.util.*;


@ExtendWith(MockitoExtension.class)
public class employeeTest {
    
@Mock 
employeeRepo er;

@Mock
DepartmentRepo dr;

@Mock
userRepo ur;

@Mock
PasswordEncoder pe;

@InjectMocks 
employeeService es;

    @Test
    void testAddEmployee(){
            Employee e=new Employee();
            e.setName("Bava");
            Department department = new Department("Testing");
            e.setDept(department);
            e.setEmail("bava@gmail.com");
            when(ur.findByUsername("bava")).thenReturn(Optional.empty());
            when(dr.findById(1L)).thenReturn(Optional.of(department));
            when(pe.encode("password")).thenReturn("encoded");
            when(er.save(e)).thenReturn(e);
            es.addEmployee(e, 1L, "bava", "password");
            assertEquals("Bava", e.getName());
    }

    @Test 
     void testDeleteEmployee(){
        long id=1L;
        doNothing().when(er).deleteById(id);
        es.deleteEmployee(id);
        verify(er, times(1)).deleteById(id);
     }
     @Test 
     void testGetEmployeeById(){
        long id=1L;
        Employee e=new Employee();
        e.setName("Bava");
        e.setDept(new Department("Development"));
        e.setEmail("bavakarni@gmail.com");
        when(er.findById(id)).thenReturn(Optional.of(e));
        Employee result=es.getEmployeeById(id);
        assertEquals("Bava", result.getName());
     }
     @Test 
     void testUpdateEmployee(){
        Employee e=new Employee();
        e.setName("Bava");
        Department department = new Department("Testing");
        e.setDept(department);
        e.setEmail("bavakarni@gmail.com");
        long id=1L;
        when(er.findById(id)).thenReturn(Optional.of(e));
        when(dr.findById(1L)).thenReturn(Optional.of(department));
        when(er.save(e)).thenReturn(e);
        es.updateEmployee(id, e, 1L);
        verify(er, times(1)).save(e);
     }

}
