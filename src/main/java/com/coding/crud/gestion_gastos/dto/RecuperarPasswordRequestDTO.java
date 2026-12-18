package com.coding.crud.gestion_gastos.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class RecuperarPasswordRequestDTO {

    @NotBlank(message = "error.email.obligatorio")
    @Email(message = "error.email.noValido")
    private String email;
}
