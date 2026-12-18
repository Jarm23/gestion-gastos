package com.coding.crud.gestion_gastos.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class GrupoDTO {
    private Long id;
    private String nombre;
    private String color;
}
