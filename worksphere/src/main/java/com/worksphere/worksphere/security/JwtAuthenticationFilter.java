
package com.worksphere.worksphere.security;

import com.worksphere.worksphere.model.User;
import com.worksphere.worksphere.repository.UserRepository;

import io.jsonwebtoken.Claims;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserRepository userRepository;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return "OPTIONS".equalsIgnoreCase(request.getMethod());
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        String authHeader = request.getHeader(HttpHeaders.AUTHORIZATION);

        // Diagnostic log: confirms whether this filter is running
        log.info(
                "JWT FILTER RUNNING: Method = {}, URI = {}, Token present = {}",
                request.getMethod(),
                request.getRequestURI(),
                authHeader != null
        );

        // No Bearer token: continue so Spring Security can handle the request
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            log.warn("JWT FILTER: Missing or invalid Authorization header");
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7);

        User user;

        try {
            // Extract claims and validate token
            Claims claims = jwtService.extractAllClaims(token);
            String email = claims.getSubject();

            if (email == null || email.isBlank()) {
                log.warn("JWT FILTER: Token does not contain an email");
                sendUnauthorized(response, "Invalid token");
                return;
            }

            log.info("JWT FILTER: Token subject = {}", email);

            // Find user
            user = userRepository.findByEmail(email).orElse(null);

            if (user == null) {
                log.warn("JWT FILTER: User not found for email = {}", email);
                sendUnauthorized(response, "Invalid or expired token");
                return;
            }

            // Check account status and token validity
            if (!"ACTIVE".equals(user.getStatus())
                    || !jwtService.isTokenValid(token, email)) {

                log.warn(
                        "JWT FILTER: User inactive or token invalid for {}",
                        email
                );

                sendUnauthorized(response, "Invalid or expired token");
                return;
            }

        } catch (Exception exception) {

            SecurityContextHolder.clearContext();

            log.error("JWT FILTER: Token validation failed", exception);

            sendUnauthorized(response, "Invalid or expired token");
            return;
        }

        // Set authentication if it has not already been set
        if (SecurityContextHolder.getContext().getAuthentication() == null) {

            List<SimpleGrantedAuthority> authorities = new ArrayList<>();

            authorities.add(
                    new SimpleGrantedAuthority("ROLE_USER")
            );

            if ("SUPER_ADMIN".equals(user.getPlatformRole())) {
                authorities.add(
                        new SimpleGrantedAuthority("SUPER_ADMIN")
                );
            }

            UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(
                            user.getEmail(),
                            null,
                            authorities
                    );

            authentication.setDetails(
                    new WebAuthenticationDetailsSource()
                            .buildDetails(request)
            );

            SecurityContextHolder.getContext()
                    .setAuthentication(authentication);

            log.info(
                    "JWT FILTER: Authentication successfully created for {}",
                    user.getEmail()
            );

        } else {
            log.info(
                    "JWT FILTER: Authentication already exists for {}",
                    user.getEmail()
            );
        }

        // Continue to the next security filter
        filterChain.doFilter(request, response);
    }

    private void sendUnauthorized(
            HttpServletResponse response,
            String message
    ) throws IOException {

        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        response.getWriter().write(
                "{\"message\":\"" + message + "\"}"
        );
    }
}
