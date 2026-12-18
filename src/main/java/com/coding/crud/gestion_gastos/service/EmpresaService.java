package com.coding.crud.gestion_gastos.service;

import com.coding.crud.gestion_gastos.dto.EmpresaDTO;
import com.coding.crud.gestion_gastos.dto.EmpresaRequestDTO;

import java.util.List;

public interface EmpresaService {
    List<EmpresaDTO> listar(Long usuarioId);
    EmpresaDTO crear(Long usuarioId, EmpresaRequestDTO request);
    EmpresaDTO actualizar(Long usuarioId, Long id, EmpresaRequestDTO request);
    void eliminar(Long usuarioId, Long id);
}
