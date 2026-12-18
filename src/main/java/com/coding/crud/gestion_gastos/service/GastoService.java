package com.coding.crud.gestion_gastos.service;

import com.coding.crud.gestion_gastos.dto.GastoDTO;
import com.coding.crud.gestion_gastos.dto.GastoRequestDTO;

import java.util.List;

public interface GastoService {
    List<GastoDTO> listarPorAnio(Long usuarioId, Long empresaId, int anio);
    GastoDTO crear(Long usuarioId, GastoRequestDTO request);
    List<GastoDTO> importar(Long usuarioId, List<GastoRequestDTO> gastos);
    void eliminar(Long usuarioId, Long id);
}
