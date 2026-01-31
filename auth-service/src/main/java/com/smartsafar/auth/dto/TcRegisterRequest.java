package com.smartsafar.auth.dto;

import lombok.Data;

@Data
public class TcRegisterRequest {
    private String name;
    private String employeeCode;
    private String password;
}
