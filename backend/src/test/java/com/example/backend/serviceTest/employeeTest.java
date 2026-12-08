package com.example.backend.serviceTest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import com.example.backend.service.employeeService;
import com.example.backend.repository.employeeRepo;
import com.example.backend.entity.Employee;
import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;
import java.util.*;


@ExtendWith(MockitoExtension.class)
public class employeeTest {
    
@Mock 
employeeRepo er;

@InjectMocks 
employeeService es;

    @Test
    void testAddEmployee(){
            Employee e=new Employee();
            e.setName("Bava");
            e.setDept("Testing");
            e.setEmail("bava@gmail.com");
            when(er.save(e)).thenReturn(e);
            es.addEmployee(e); 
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
        e.setDept("Development");
        e.setEmail("bavakarni@gmail.com");
        when(er.findById(id)).thenReturn(Optional.of(e));
        Employee result=es.getEmployeeById(id);
        assertEquals("Bava", result.getName());
     }
     @Test 
     void testUpdateEmployee(){
        Employee e=new Employee();
        e.setName("Bava");
        e.setDept("Testing");
        e.setEmail("bavakarni@gmail.com");
        long id=1L;
        when(er.findById(id)).thenReturn(Optional.of(e));
        when(er.save(e)).thenReturn(e);
        es.updateEmployee(id, e);
        verify(er, times(1)).save(e);
     }


}
