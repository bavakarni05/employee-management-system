
package com.example.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.backend.entity.Project;
import com.example.backend.repository.ProjectRepo;

@Service
public class projectService {

    private final ProjectRepo pr;

    public projectService(ProjectRepo pr) {
        this.pr = pr;
    }

    // Create project
    public Project createProject(Project project) {

        if (pr.findByProjectName(project.getProjectName()).isPresent()) {
            throw new RuntimeException("Project name already exists");
        }

        return pr.save(project);
    }

    // Get all projects
    public List<Project> getAllProjects() {
        return pr.findAll();
    }

    // Get project by ID
    public Project getProjectById(Long id) {
        return pr.findById(id)
                .orElseThrow(() -> new RuntimeException("Project not found"));
    }

    // Update project
    public Project updateProject(Long id, Project updatedProject) {

        Project existingProject = getProjectById(id);

        if (!existingProject.getProjectName().equals(updatedProject.getProjectName())
                && pr.findByProjectName(updatedProject.getProjectName()).isPresent()) {
            throw new RuntimeException("Project name already exists");
        }

        existingProject.setProjectName(updatedProject.getProjectName());
        existingProject.setDescription(updatedProject.getDescription());
        existingProject.setStatus(updatedProject.getStatus());

        return pr.save(existingProject);
    }

    // Delete project
    public void deleteProject(Long id) {

        Project project = getProjectById(id);

        pr.delete(project);
    }
}
