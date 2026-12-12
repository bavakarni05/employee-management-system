package com.example.backend.controllerTest;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.Arrays;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.example.backend.controller.employeeController;
import com.example.backend.entity.Department;
import com.example.backend.entity.Employee;
import com.example.backend.service.employeeService;
import com.example.backend.service.jwtService;

import org.springframework.http.MediaType;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;

@AutoConfigureMockMvc(addFilters = false)
@WebMvcTest(employeeController.class)
public class employeeControllerTest {

    @Autowired
    MockMvc mockMvc;

    @MockitoBean
    employeeService es;

    @MockitoBean
    jwtService js;

    @Test
    void testGetEmployees() throws Exception {


        Employee e1 = new Employee();
        e1.setName("Bava");
        e1.setEmail("bava@gmail.com");

        Employee e2 = new Employee();
        e2.setName("Arun");
        e2.setEmail("arun@gmail.com");

        List<Employee> employees = Arrays.asList(e1, e2);

        when(es.getAllEmployee()).thenReturn(employees);

        mockMvc.perform(get("/api/employee/getting"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Bava"))
                .andExpect(jsonPath("$[1].name").value("Arun"));
    }

    @Test 
    void testAddEmployee() throws Exception{
        Employee e=new Employee();
        e.setName("Bava");
        e.setDept(new Department("Testing"));
        e.setEmail("bava@gmail.com");
        when(es.addEmployee(
                any(Employee.class),
                eq(1L),
                eq("bava"),
                eq("password"),
                eq("BENCH"),
                eq(null))).thenReturn(e);
        mockMvc.perform(post("/api/employee/add")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                {
                    "name": "Bava",
                    "email": "bava@gmail.com",
                    "departmentId": 1,
                    "username": "bava",
                    "password": "password",
                    "allocationType": "BENCH"
                }
                """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.name").value("Bava"))
            .andExpect(jsonPath("$.email").value("bava@gmail.com"));
    }
}