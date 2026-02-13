package com.smartsafar.auth.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tc")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Tc {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer tcId;

    private String name;

    @Column(unique = true)
    private String employeeCode;

    private String passwordHash;
}
