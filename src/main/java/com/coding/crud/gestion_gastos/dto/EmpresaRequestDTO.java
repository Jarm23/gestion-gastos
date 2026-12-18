package com.coding.crud.gestion_gastos.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;

@Data
public class EmpresaRequestDTO {

    @NotBlank(message = "error.empresa.nombreObligatorio")
    @Size(max = 100, message = "error.empresa.nombreMax100")
    private String nombre;

    @Size(max = 50, message = "error.empresa.categoriaMax50")
    private String categoria;

    @Size(max = 255, message = "error.empresa.direccionMax255")
    private String direccion;

    // Opcional: al indicarla, la empresa se da por finalizada y sale de la página principal
    private LocalDate fechaFin;
}
