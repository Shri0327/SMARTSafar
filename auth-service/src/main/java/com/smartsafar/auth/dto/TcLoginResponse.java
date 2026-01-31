package com.smartsafar.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class TcLoginResponse {
    private String token;
    private String employeeCode;
    private String name;
}
