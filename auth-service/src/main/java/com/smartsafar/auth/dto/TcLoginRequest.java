package com.smartsafar.auth.dto;

import lombok.Data;

@Data
public class TcLoginRequest {
    private String employeeCode;
    private String password;
}
