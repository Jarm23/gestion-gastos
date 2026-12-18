package com.coding.crud.gestion_gastos.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class GastoRequestDTO {

    //Lo obtiene desde la clase de Gasto

    @NotBlank(message = "error.descripcion.obligatoria")
    @Size(max = 255, message = "error.descripcion.max255")
    private String descripcion;

    @NotNull(message = "error.monto.obligatorio")
    @Positive(message = "error.monto.positivo")
    @Digits(integer = 10, fraction = 2, message = "error.monto.decimales")
    private BigDecimal monto;

    @NotNull(message = "error.categoria.obligatoria")
    private Long categoriaId;

    @NotNull(message = "error.fecha.obligatoria")
    @PastOrPresent(message = "error.fecha.futura")
    private LocalDate fecha;

    // Opcional: sin valor el gasto es personal; con valor, de esa empresa del usuario
    private Long empresaId;
}
