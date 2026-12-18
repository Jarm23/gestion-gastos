package com.coding.crud.gestion_gastos.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class GrupoRequestDTO {

    @NotBlank(message = "error.nombre.obligatorio")
    @Size(max = 50, message = "error.nombre.max50")
    private String nombre;

    @NotNull(message = "error.color.obligatorio")
    @Pattern(regexp = "^#[0-9a-fA-F]{6}$", message = "error.color.noValido")
    private String color;
}
