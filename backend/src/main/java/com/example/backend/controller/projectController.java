
package com.example.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.example.backend.entity.Employee;
import com.example.backend.entity.Project;
import com.example.backend.service.employeeService;
import com.example.backend.service.projectService;

@RestController
@RequestMapping("/api/projects")
public class projectController {

    private final projectService ps;
    private final employeeService es;

    public projectController(projectService ps, employeeService es) {
        this.ps = ps;
        this.es = es;
    }

    // Create project
    @PostMapping("/add")
    public Project createProject(@RequestBody Project project) {
        return ps.createProject(project);
    }

    // Get all projects
    @GetMapping("/getting")
    public List<Project> getAllProjects() {
        return ps.getAllProjects();
    }

    // Get project by ID
    @GetMapping("/get/{id}")
    public Project getProjectById(@PathVariable Long id) {
        return ps.getProjectById(id);
    }

    // Get employees assigned to a project
    @GetMapping("/{id}/employees")
    public List<Employee> getEmployeesByProjectId(@PathVariable Long id) {
        return es.getEmployeesByProjectId(id);
    }

    // Update project
    @PutMapping("/update/{id}")
    public Project updateProject(
            @PathVariable Long id,
            @RequestBody Project project) {
        return ps.updateProject(id, project);
    }

    // Delete project
    @DeleteMapping("/delete/{id}")
    public String deleteProject(@PathVariable Long id) {
        ps.deleteProject(id);
        return "Project deleted successfully";
    }
}
