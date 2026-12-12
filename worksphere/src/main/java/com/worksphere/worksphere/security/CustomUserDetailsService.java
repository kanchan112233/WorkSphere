
package com.worksphere.worksphere.service;

import com.worksphere.worksphere.model.User;
import com.worksphere.worksphere.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String email) {

        // Find user using email
        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new UsernameNotFoundException("User not found"));

        // Give SUPER_ADMIN authority only to platform super admins
        if ("SUPER_ADMIN".equals(user.getPlatformRole())) {

            return org.springframework.security.core.userdetails.User
                    .withUsername(user.getEmail())
                    .password(user.getPasswordHash())
                    .authorities("ROLE_USER", "SUPER_ADMIN")
                    .disabled(!"ACTIVE".equals(user.getStatus()))
                    .build();
        }

        // Normal user
        return org.springframework.security.core.userdetails.User
                .withUsername(user.getEmail())
                .password(user.getPasswordHash())
                .authorities("ROLE_USER")
                .disabled(!"ACTIVE".equals(user.getStatus()))
                .build();
    }
}
