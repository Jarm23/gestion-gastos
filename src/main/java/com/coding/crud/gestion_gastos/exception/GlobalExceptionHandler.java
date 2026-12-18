package com.coding.crud.gestion_gastos.exception;

import org.springframework.context.MessageSource;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Locale;
import java.util.Map;

/**
 * Los errores llevan una clave (p. ej. "error.empresa.noEncontrada") y aquí se convierte en el texto
 * de i18n/messages_es.properties o i18n/messages_en.properties, según la cabecera Accept-Language.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private final MessageSource mensajes;

    public GlobalExceptionHandler(MessageSource mensajes) {
        this.mensajes = mensajes;
    }

    @ExceptionHandler(AuthException.class)
    public ResponseEntity<Map<String, String>> handleAuth(AuthException ex, Locale locale) {
        return respuesta(ex.getStatus(), ex.getMessage(), locale);
    }

    @ExceptionHandler(ApiException.class)
    public ResponseEntity<Map<String, String>> handleApi(ApiException ex, Locale locale) {
        return respuesta(ex.getStatus(), ex.getMessage(), locale);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidation(MethodArgumentNotValidException ex, Locale locale) {
        String clave = ex.getBindingResult().getFieldErrors().stream()
                .map(e -> e.getDefaultMessage())
                .findFirst()
                .orElse("error.datos.noValidos");
        return respuesta(HttpStatus.BAD_REQUEST, clave, locale);
    }

    // Si una clave no está en el archivo, se devuelve tal cual en vez de fallar
    private ResponseEntity<Map<String, String>> respuesta(HttpStatus status, String clave, Locale locale) {
        String texto = mensajes.getMessage(clave, null, clave, locale);
        return ResponseEntity.status(status).body(Map.of("mensaje", texto));
    }
}
