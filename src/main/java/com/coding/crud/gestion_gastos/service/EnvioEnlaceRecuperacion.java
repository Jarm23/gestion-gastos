package com.coding.crud.gestion_gastos.service;

/**
 * Cómo llega el enlace de recuperación al usuario.
 * Hoy se escribe en la consola; para enviarlo por email basta con otra implementación (SMTP).
 */
public interface EnvioEnlaceRecuperacion {
    void enviar(String email, String enlace);
}
