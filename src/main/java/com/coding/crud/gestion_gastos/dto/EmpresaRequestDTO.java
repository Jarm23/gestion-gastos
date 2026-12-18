package com.coding.crud.gestion_gastos.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;

@Data
public class EmpresaRequestDTO {

    @NotBlank(message = "El nombre de la empresa es obligatorio")
    @Size(max = 100, message = "El nombre de la empresa no puede exceder 100 caracteres")
    private String nombre;

    @Size(max = 50, message = "La categoría de la empresa no puede exceder 50 caracteres")
    private String categoria;

    @Size(max = 255, message = "La dirección no puede exceder 255 caracteres")
    private String direccion;

    // Opcional: al indicarla, la empresa se da por finalizada y sale de la página principal
    private LocalDate fechaFin;
}
