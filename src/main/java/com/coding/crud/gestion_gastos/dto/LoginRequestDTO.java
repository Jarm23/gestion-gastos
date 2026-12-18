package com.coding.crud.gestion_gastos.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginRequestDTO {

    @NotBlank(message = "error.email.obligatorio")
    @Email(message = "error.email.noValido")
    private String email;

    @NotBlank(message = "error.password.obligatoria")
    private String password;
}
