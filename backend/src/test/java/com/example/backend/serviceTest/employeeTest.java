package com.example.backend.serviceTest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import com.example.backend.service.employeeService;
import com.example.backend.repository.employeeRepo;
import com.example.backend.repository.DepartmentRepo;
import com.example.backend.repository.userRepo;
import com.example.backend.repository.BenchRepo;
import com.example.backend.repository.ProjectRepo;
import com.example.backend.entity.Employee;
import com.example.backend.entity.Department;
import com.example.backend.entity.Bench;
import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;
import java.util.*;
import org.springframework.security.crypto.password.PasswordEncoder;


@ExtendWith(MockitoExtension.class)
public class employeeTest {
    
@Mock 
employeeRepo er;

@Mock
DepartmentRepo dr;

@Mock
userRepo ur;

@Mock
ProjectRepo pr;

@Mock
BenchRepo br;

@Mock
PasswordEncoder pe;

@InjectMocks 
employeeService es;

    @Test
    void testAddEmployee(){
            Employee e=new Employee();
            e.setName("Bava");
            e.setEmail("bava@gmail.com");

            Department dept = new Department("Testing");
            when(ur.findByUsername("bava")).thenReturn(Optional.empty());
            when(dr.findById(1L)).thenReturn(Optional.of(dept));
            when(pe.encode("password")).thenReturn("encoded-password");
            when(br.save(any(Bench.class))).thenAnswer(invocation -> invocation.getArgument(0));
            when(er.save(e)).thenReturn(e);

            es.addEmployee(e, 1L, "bava", "password", "BENCH", null);

            assertEquals("Bava", e.getName());
            assertEquals(dept, e.getDept());
    }

    @Test 
     void testDeleteEmployee(){
        long id=1L;
        Employee employee = new Employee();
        when(er.findById(id)).thenReturn(Optional.of(employee));
        when(br.findByEmployee_Id(id)).thenReturn(Optional.empty());
        es.deleteEmployee(id);
        verify(er, times(1)).delete(employee);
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
        e.setEmail("bavakarni@gmail.com");
        long id=1L;
        Department dept = new Department("Testing");
        when(er.findById(id)).thenReturn(Optional.of(e));
        when(dr.findById(1L)).thenReturn(Optional.of(dept));
        when(er.save(e)).thenReturn(e);
        es.updateEmployee(id, e, 1L);
        verify(er, times(1)).save(e);
     }


}
