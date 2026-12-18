package com.coding.crud.gestion_gastos.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegistroRequestDTO {

    @NotBlank(message = "error.nombre.obligatorio")
    @Size(max = 100, message = "error.nombre.max100")
    private String nombre;

    @NotBlank(message = "error.email.obligatorio")
    @Email(message = "error.email.noValido")
    private String email;

    @NotBlank(message = "error.password.obligatoria")
    @Size(min = 6, max = 72, message = "error.password.longitud")
    private String password;
}
