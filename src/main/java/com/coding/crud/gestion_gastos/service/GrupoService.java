package com.coding.crud.gestion_gastos.service;

import com.coding.crud.gestion_gastos.dto.GrupoDTO;
import com.coding.crud.gestion_gastos.dto.GrupoRequestDTO;

import java.util.List;

public interface GrupoService {
    List<GrupoDTO> listar(Long usuarioId);
    GrupoDTO crear(Long usuarioId, GrupoRequestDTO request);
    GrupoDTO actualizar(Long usuarioId, Long id, GrupoRequestDTO request);
    void eliminar(Long usuarioId, Long id);
}
