package com.coding.crud.gestion_gastos.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class CategoriaRequestDTO {

    @NotBlank(message = "error.nombre.obligatorio")
    @Size(max = 50, message = "error.nombre.max50")
    private String nombre;

    @NotNull(message = "error.prioridad.obligatoria")
    @Min(value = 1, message = "error.prioridad.minimo")
    private Integer prioridad;

    @NotNull(message = "error.color.obligatorio")
    @Pattern(regexp = "^#[0-9a-fA-F]{6}$", message = "error.color.noValido")
    private String color;

    // Opcional: sin valor, la categoría queda fuera de cualquier grupo
    private Long grupoId;
}
