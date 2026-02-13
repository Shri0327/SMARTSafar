package com.smartsafar.auth.service;

import java.util.Collections;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;

import com.smartsafar.auth.repository.UserRepository;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    @Autowired
    private UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String identifier)
            throws UsernameNotFoundException {

        com.smartsafar.auth.entity.User user;

        if (identifier.contains("@")) {
            user = userRepository.findByEmail(identifier)
                    .orElseThrow(() ->
                            new UsernameNotFoundException("User not found")
                    );
        } else {
            user = userRepository.findByPhone(identifier)
                    .orElseThrow(() ->
                            new UsernameNotFoundException("User not found")
                    );
        }

        return new org.springframework.security.core.userdetails.User(
                user.getEmail(),       
                user.getPassword(),    
                Collections.emptyList()
        );
    }
}
