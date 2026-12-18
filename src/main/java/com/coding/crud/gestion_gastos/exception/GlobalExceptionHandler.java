package com.coding.crud.gestion_gastos.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Locale;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    // Locale sale de la cabecera Accept-Language que envía el frontend según el idioma elegido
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
        String mensaje = ex.getBindingResult().getFieldErrors().stream()
                .map(e -> e.getDefaultMessage())
                .findFirst()
                .orElse("Datos no válidos");
        return respuesta(HttpStatus.BAD_REQUEST, mensaje, locale);
    }

    private ResponseEntity<Map<String, String>> respuesta(HttpStatus status, String mensaje, Locale locale) {
        return ResponseEntity.status(status).body(Map.of("mensaje", Traducciones.traducir(mensaje, locale)));
    }
}
