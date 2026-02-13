package com.smartsafar.auth.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.smartsafar.auth.dto.*;
import com.smartsafar.auth.entity.Tc;
import com.smartsafar.auth.repository.TcRepository;
import com.smartsafar.auth.security.JwtUtil;

@RestController
@RequestMapping("/auth/tc")
public class TcAuthController {

    @Autowired
    private TcRepository tcRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    // ---------- REGISTER TC ----------
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody TcRegisterRequest request) {

        if (tcRepository.existsByEmployeeCode(request.getEmployeeCode())) {
            return ResponseEntity
                    .badRequest()
                    .body("Employee code already exists");
        }

        Tc tc = new Tc();
        tc.setName(request.getName());
        tc.setEmployeeCode(request.getEmployeeCode());
        tc.setPasswordHash(
                passwordEncoder.encode(request.getPassword())
        );

        tcRepository.save(tc);

        return ResponseEntity.ok("TC registered successfully");
    }

    // ---------- LOGIN TC ----------
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody TcLoginRequest request) {

        Tc tc = tcRepository
                .findByEmployeeCode(request.getEmployeeCode())
                .orElse(null);

        if (tc == null) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Invalid credentials");
        }

        boolean match = passwordEncoder.matches(
                request.getPassword(),
                tc.getPasswordHash()
        );

        if (!match) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Invalid credentials");
        }

        String token = jwtUtil.generateToken(tc.getEmployeeCode());

        return ResponseEntity.ok(
                new TcLoginResponse(
                        token,
                        tc.getEmployeeCode(),
                        tc.getName()
                )
        );
    }
}
