package com.coding.crud.gestion_gastos.service;

import com.coding.crud.gestion_gastos.dto.RecuperarPasswordRequestDTO;
import com.coding.crud.gestion_gastos.dto.RestablecerPasswordRequestDTO;

public interface RecuperacionPasswordService {
    void solicitar(RecuperarPasswordRequestDTO request);
    void restablecer(RestablecerPasswordRequestDTO request);
}
