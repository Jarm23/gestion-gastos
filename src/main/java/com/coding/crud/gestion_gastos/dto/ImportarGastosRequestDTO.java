package com.coding.crud.gestion_gastos.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
public class ImportarGastosRequestDTO {
    @NotEmpty(message = "error.importar.vacio")
    @Size(max = 1000, message = "error.importar.maximo")
    private List<@Valid GastoRequestDTO> gastos;
}
