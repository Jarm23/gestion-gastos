package com.coding.crud.gestion_gastos.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RestablecerPasswordRequestDTO {

    @NotBlank(message = "error.enlace.noValido")
    private String token;

    // Mismas reglas que en el registro
    @NotBlank(message = "error.password.obligatoria")
    @Size(min = 6, max = 72, message = "error.password.longitud")
    private String password;
}
