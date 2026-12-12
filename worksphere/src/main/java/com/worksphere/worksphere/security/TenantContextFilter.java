
package com.worksphere.worksphere.security;

import com.worksphere.worksphere.model.User;
import com.worksphere.worksphere.model.CompanyMembership;
import com.worksphere.worksphere.repository.UserRepository;
import com.worksphere.worksphere.repository.CompanyMembershipRepository;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;

import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.Locale;

@Component
@RequiredArgsConstructor
public class TenantContextFilter extends OncePerRequestFilter {

    private final UserRepository userRepository;
    private final CompanyMembershipRepository membershipRepository;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {

        String path = request.getServletPath();

        return !(path.startsWith("/api/v1/projects")
                || path.startsWith("/api/v1/tasks")
                || path.startsWith("/api/v1/employees")
                || path.startsWith("/api/v1/team"));
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        // Check authentication
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {

            sendError(
                    response,
                    HttpStatus.UNAUTHORIZED,
                    "Authentication is required"
            );
            return;
        }

        // Read company ID from request header
        String companyHeader = request.getHeader("X-Company-Id");

        if (companyHeader == null || companyHeader.isBlank()) {

            sendError(
                    response,
                    HttpStatus.BAD_REQUEST,
                    "X-Company-Id header is required"
            );
            return;
        }

        Long companyId;

        try {
            companyId = Long.parseLong(companyHeader);

            if (companyId <= 0) {
                throw new NumberFormatException();
            }

        } catch (NumberFormatException exception) {

            sendError(
                    response,
                    HttpStatus.BAD_REQUEST,
                    "Invalid company ID"
            );
            return;
        }

        // Find authenticated user
        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElse(null);

        if (user == null || !"ACTIVE".equals(user.getStatus())) {

            sendError(
                    response,
                    HttpStatus.UNAUTHORIZED,
                    "User is inactive or does not exist"
            );
            return;
        }

        // Verify company membership
        CompanyMembership membership =
                membershipRepository
                        .findByCompanyIdAndUserId(companyId, user.getId())
                        .orElse(null);

        if (membership == null
                || !"ACTIVE".equals(membership.getStatus())
                || !"ACTIVE".equals(membership.getCompany().getStatus())) {

            sendError(
                    response,
                    HttpStatus.FORBIDDEN,
                    "You do not have access to this company"
            );
            return;
        }

        // Verify company role
        String companyRole = membership.getRole();

        if (companyRole == null || companyRole.isBlank()) {

            sendError(
                    response,
                    HttpStatus.FORBIDDEN,
                    "Your company role is not configured"
            );
            return;
        }

        companyRole = companyRole.trim().toUpperCase(Locale.ROOT);

        if (!List.of(
                "COMPANY_ADMIN",
                "MANAGER",
                "EMPLOYEE"
        ).contains(companyRole)) {

            sendError(
                    response,
                    HttpStatus.FORBIDDEN,
                    "Invalid company role"
            );
            return;
        }

        // Store verified company context
        CompanyContext.set(companyId, companyRole);

        try {

            // Create temporary authentication with company role
            UsernamePasswordAuthenticationToken companyAuthentication =
                    new UsernamePasswordAuthenticationToken(
                            authentication.getPrincipal(),
                            null,
                            List.of(
                                    new SimpleGrantedAuthority("ROLE_USER"),
                                    new SimpleGrantedAuthority(
                                            "ROLE_" + companyRole
                                    )
                            )
                    );

            companyAuthentication.setDetails(authentication.getDetails());

            SecurityContextHolder.getContext()
                    .setAuthentication(companyAuthentication);

            // Continue request
            filterChain.doFilter(request, response);

        } finally {

            // Restore original JWT authentication
            SecurityContextHolder.getContext()
                    .setAuthentication(authentication);

            // Clear company context
            CompanyContext.clear();
        }
    }

    // Send JSON error response
    private void sendError(
            HttpServletResponse response,
            HttpStatus status,
            String message) throws IOException {

        response.setStatus(status.value());
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        response.getWriter().write(
                "{\"message\":\"" + message + "\"}"
        );
    }
}
