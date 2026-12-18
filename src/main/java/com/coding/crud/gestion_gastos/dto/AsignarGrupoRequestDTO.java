package com.coding.crud.gestion_gastos.dto;

import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

import java.util.List;

@Data
public class AsignarGrupoRequestDTO {

    @NotEmpty(message = "Selecciona al menos una categoría")
    private List<Long> categoriaIds;

    // null = sacar las categorías de cualquier grupo
    private Long grupoId;
}
