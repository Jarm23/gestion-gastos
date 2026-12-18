package com.coding.crud.gestion_gastos.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RestablecerPasswordRequestDTO {

    @NotBlank(message = "El enlace no es válido o ha caducado")
    private String token;

    // Mismas reglas que en el registro
    @NotBlank(message = "La contraseña es obligatoria")
    @Size(min = 6, max = 72, message = "La contraseña debe tener entre 6 y 72 caracteres")
    private String password;
}
