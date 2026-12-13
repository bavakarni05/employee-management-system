package com.example.backend.logging;

import java.util.Locale;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Component
public class BusinessAuditLogger {

    private static final Logger logger = LoggerFactory.getLogger(BusinessAuditLogger.class);

    public void log(String event) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()) {
            logAs("System", "system", event);
            return;
        }

        String role = authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .filter(authority -> authority.startsWith("ROLE_"))
                .map(authority -> formatRole(authority.substring("ROLE_".length())))
                .findFirst()
                .orElse("User");

        logAs(role, authentication.getName(), event);
    }

    public void logAs(String role, String username, String event) {
        String safeRole = singleLine(role);
        String safeUsername = singleLine(username);
        String safeEvent = singleLine(event);
        Runnable writeLog = () -> logger.info("[AUDIT] {} ({}) {}", safeRole, safeUsername, safeEvent);

        if (TransactionSynchronizationManager.isActualTransactionActive()
                && TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    writeLog.run();
                }
            });
        } else {
            writeLog.run();
        }
    }

    private static String formatRole(String role) {
        String normalizedRole = role.toLowerCase(Locale.ROOT);
        return normalizedRole.isEmpty()
                ? "User"
                : Character.toUpperCase(normalizedRole.charAt(0)) + normalizedRole.substring(1);
    }

    private static String singleLine(String value) {
        return value.replace('\r', ' ').replace('\n', ' ');
    }
}
