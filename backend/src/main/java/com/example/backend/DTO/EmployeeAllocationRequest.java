
package com.example.backend.DTO;

public class EmployeeAllocationRequest {

    private String allocationType;
    private Long projectId;

    public EmployeeAllocationRequest() {
    }

    public String getAllocationType() {
        return allocationType;
    }

    public void setAllocationType(String allocationType) {
        this.allocationType = allocationType;
    }

    public Long getProjectId() {
        return projectId;
    }

    public void setProjectId(Long projectId) {
        this.projectId = projectId;
    }
}
