package com.coding.crud.gestion_gastos.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

/** Solo para desarrollo: muestra el enlace en la consola del backend en lugar de enviar un email. */
@Service
public class EnvioEnlaceRecuperacionConsola implements EnvioEnlaceRecuperacion {

    private static final Logger log = LoggerFactory.getLogger(EnvioEnlaceRecuperacionConsola.class);

    @Override
    public void enviar(String email, String enlace) {
        log.info("Enlace para restablecer la contraseña de {}: {}", email, enlace);
    }
}
