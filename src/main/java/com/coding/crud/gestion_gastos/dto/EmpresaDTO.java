package com.coding.crud.gestion_gastos.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDate;

@Data
@AllArgsConstructor
public class EmpresaDTO {
    private Long id;
    private String nombre;
    private String categoria;
    private String direccion;
    private LocalDate fechaAlta;
    // null mientras la empresa siga activa
    private LocalDate fechaFin;
}
