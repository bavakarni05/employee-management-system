
package com.example.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
            .csrf(csrf -> csrf.disable())

            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )

            .authorizeHttpRequests(auth -> auth

                // Public endpoints
                .requestMatchers(
                    "/api/auth/login",
                    "/api/auth/refresh",
            
                    "/", "/index.html", "/css/*", "/js/*", "/favicon.ico",
                    "/swagger-ui/**",
                    "/v3/api-docs/**"
                ).permitAll()

                // Admin-only employee operations
                .requestMatchers(
                    "/api/employee/add",
                    "/api/employee/getting",
                    "/api/employee/get/**",
                    "/api/employee/update/**",
                    "/api/employee/delete/**",
                    "/api/employee/page"
                ).hasRole("ADMIN")

                // Admin-only department operations
                .requestMatchers("/api/department/**")
                .hasRole("ADMIN")

                // Admin-only admin management operations
                .requestMatchers("/api/admin/**")
                .hasRole("ADMIN")

                    // Admin-only project operations
                    .requestMatchers("/api/projects/**")
                    .hasRole("ADMIN")

                    // Admin-only bench operations
                    .requestMatchers("/api/bench/**")
                    .hasRole("ADMIN")
                
                 .requestMatchers(
                           "/api/employee/my-profile",
                           "/api/employee/change-password"
                 ).hasRole("EMPLOYEE")

                 .requestMatchers(
                           "/api/leave/apply",
                           "/api/leave/my-requests",
                           "/api/leave/cancel/**"

                  ).hasRole("EMPLOYEE")

                  .requestMatchers(
                           "/api/leave/all",
                           "/api/leave/pending",
                           "/api/leave/approve/**",
                           "/api/leave/reject/**"
                   ).hasRole("ADMIN")
                   .requestMatchers("/api/auth/logout").authenticated()
                // All remaining endpoints require authentication
                  .anyRequest().authenticated()
            )

            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }
}
