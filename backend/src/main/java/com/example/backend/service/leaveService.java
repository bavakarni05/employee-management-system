
package com.example.backend.service;

import com.example.backend.entity.Employee;
import com.example.backend.entity.LeaveRequest;
import com.example.backend.entity.LeaveRequest.LeaveStatus;
import com.example.backend.repository.employeeRepo;
import com.example.backend.repository.leaveRepo;
import com.example.backend.logging.BusinessAuditLogger;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class leaveService {

    private final leaveRepo lr;
    private final employeeRepo er;
    private final BusinessAuditLogger auditLogger;

    public leaveService(leaveRepo lr, employeeRepo er, BusinessAuditLogger auditLogger) {
        this.lr = lr;
        this.er = er;
        this.auditLogger = auditLogger;
    }

   
    public LeaveRequest applyLeave(String username, LeaveRequest request) {

        Employee employee = er.findByUser_Username(username)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        if (request.getStartDate() == null || request.getEndDate() == null) {
            throw new RuntimeException("Leave dates are required");
        }

        if (request.getStartDate().isBefore(LocalDate.now())) {
            throw new RuntimeException("Cannot apply for past dates");
        }

        if (request.getEndDate().isBefore(request.getStartDate())) {
            throw new RuntimeException("End date cannot be before start date");
        }

        if (request.getLeaveType() == null) {
            throw new RuntimeException("Leave type is required");
        }

        if (request.getReason() == null || request.getReason().isBlank()) {
            throw new RuntimeException("Leave reason is required");
        }

        Long employeeId = employee.getId();

        boolean pendingExists =
                lr.existsByEmployee_IdAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                        employeeId,
                        LeaveStatus.PENDING,
                        request.getEndDate(),
                        request.getStartDate()
                );

        boolean approvedExists =
                lr.existsByEmployee_IdAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                        employeeId,
                        LeaveStatus.APPROVED,
                        request.getEndDate(),
                        request.getStartDate()
                );

        if (pendingExists || approvedExists) {
            throw new RuntimeException("You already have a leave request for these dates");
        }

        request.setEmployee(employee);
        request.setStatus(LeaveStatus.PENDING);
        request.setAdminRemark(null);

        LeaveRequest savedRequest = lr.save(request);
        auditLogger.log("applied for leave request with ID: " + savedRequest.getId());
        return savedRequest;
    }

    
    public List<LeaveRequest> getMyLeaves(String username) {

        Employee employee = er.findByUser_Username(username)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        return lr.findByEmployee_IdOrderByStartDateDesc(employee.getId());
    }

    
    public LeaveRequest cancelLeave(Long leaveId, String username) {

        LeaveRequest leave = lr.findById(leaveId)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));

        if (!leave.getEmployee().getUser().getUsername().equals(username)) {
            throw new RuntimeException("You cannot cancel another employee's leave");
        }

        if (leave.getStatus() != LeaveStatus.PENDING) {
            throw new RuntimeException("Only pending requests can be cancelled");
        }

        leave.setStatus(LeaveStatus.CANCELLED);

        LeaveRequest cancelledLeave = lr.save(leave);
        auditLogger.log("cancelled leave request with ID: " + leaveId);
        return cancelledLeave;
    }

    
    public List<LeaveRequest> getAllLeaves() {
        return lr.findAllByOrderByStartDateDesc();
    }

    
    public List<LeaveRequest> getPendingLeaves() {
        return lr.findByStatusOrderByStartDateAsc(LeaveStatus.PENDING);
    }

    
    @Transactional
    public LeaveRequest approveLeave(Long leaveId, String remark) {

        LeaveRequest leave = lr.findById(leaveId)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));

        if (leave.getStatus() != LeaveStatus.PENDING) {
            throw new RuntimeException("Only pending requests can be approved");
        }

        leave.setStatus(LeaveStatus.APPROVED);
        leave.setAdminRemark(remark);

        LeaveRequest approvedLeave = lr.save(leave);
        auditLogger.log("approved leave request with ID: " + leaveId);
        return approvedLeave;
    }

    
    @Transactional
    public LeaveRequest rejectLeave(Long leaveId, String remark) {

        LeaveRequest leave = lr.findById(leaveId)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));

        if (leave.getStatus() != LeaveStatus.PENDING) {
            throw new RuntimeException("Only pending requests can be rejected");
        }

        if (remark == null || remark.isBlank()) {
            throw new RuntimeException("Rejection reason is required");
        }

        leave.setStatus(LeaveStatus.REJECTED);
        leave.setAdminRemark(remark);

        LeaveRequest rejectedLeave = lr.save(leave);
        auditLogger.log("rejected leave request with ID: " + leaveId);
        return rejectedLeave;
    }
}
