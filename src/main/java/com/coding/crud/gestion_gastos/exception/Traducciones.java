package com.coding.crud.gestion_gastos.exception;

import java.util.Locale;
import java.util.Map;

/**
 * Los mensajes de error se escriben en español en el código. Si el navegador pide inglés
 * (cabecera Accept-Language), se devuelven traducidos; un mensaje sin traducción sale tal cual.
 */
final class Traducciones {

    private static final Map<String, String> INGLES = Map.ofEntries(
            Map.entry("Debes iniciar sesión", "You must sign in"),
            Map.entry("Datos no válidos", "Invalid data"),
            Map.entry("Ya existe una cuenta con ese email", "An account with that email already exists"),
            Map.entry("Email o contraseña incorrectos", "Incorrect email or password"),
            Map.entry("El enlace no es válido o ha caducado", "The link is invalid or has expired"),
            Map.entry("El nombre es obligatorio", "Name is required"),
            Map.entry("El nombre no puede exceder 50 caracteres", "Name cannot exceed 50 characters"),
            Map.entry("El nombre no puede exceder 100 caracteres", "Name cannot exceed 100 characters"),
            Map.entry("El email es obligatorio", "Email is required"),
            Map.entry("El email no es válido", "Email is not valid"),
            Map.entry("La contraseña es obligatoria", "Password is required"),
            Map.entry("La contraseña debe tener entre 6 y 72 caracteres", "Password must be between 6 and 72 characters"),
            Map.entry("La prioridad es obligatoria", "Priority is required"),
            Map.entry("La prioridad debe ser 1 o mayor", "Priority must be 1 or higher"),
            Map.entry("El color es obligatorio", "Color is required"),
            Map.entry("El color no es válido", "Color is not valid"),
            Map.entry("La descripcion no puede estar vacia", "Description cannot be empty"),
            Map.entry("La descripción no puede exceder 255 caracteres", "Description cannot exceed 255 characters"),
            Map.entry("El monto es obligatorio", "Amount is required"),
            Map.entry("El monto debe ser un valor positivo", "Amount must be positive"),
            Map.entry("El monto admite como máximo 2 decimales", "Amount allows at most 2 decimals"),
            Map.entry("La categoria es obligatoria", "Category is required"),
            Map.entry("La fecha es obligatoria", "Date is required"),
            Map.entry("La fecha no puede ser futura", "Date cannot be in the future"),
            Map.entry("El archivo esta vacio", "The file is empty"),
            Map.entry("Como máximo 1000 gastos por importación", "At most 1000 expenses per import"),
            Map.entry("Ya tienes una categoría con ese nombre", "You already have a category with that name"),
            Map.entry("No puedes eliminar una categoría que tiene gastos", "You cannot delete a category that has expenses"),
            Map.entry("Debes conservar al menos una categoría", "You must keep at least one category"),
            Map.entry("Categoría no encontrada", "Category not found"),
            Map.entry("Grupo no encontrado", "Group not found"),
            Map.entry("Selecciona al menos una categoría", "Select at least one category"),
            Map.entry("Ya tienes un grupo con ese nombre", "You already have a group with that name"),
            Map.entry("Gasto no encontrado", "Expense not found"),
            Map.entry("Empresa no encontrada", "Company not found"),
            Map.entry("Ya tienes una empresa con ese nombre", "You already have a company with that name"),
            Map.entry("No puedes eliminar una empresa que tiene gastos. Ponle fecha de fin para ocultarla",
                    "You cannot delete a company that has expenses. Set an end date to hide it"),
            Map.entry("La fecha de fin no puede ser anterior a la fecha de alta",
                    "The end date cannot be earlier than the date added"),
            Map.entry("El nombre de la empresa es obligatorio", "Company name is required"),
            Map.entry("El nombre de la empresa no puede exceder 100 caracteres", "Company name cannot exceed 100 characters"),
            Map.entry("La categoría de la empresa no puede exceder 50 caracteres", "Company category cannot exceed 50 characters"),
            Map.entry("La dirección no puede exceder 255 caracteres", "Address cannot exceed 255 characters")
    );

    private Traducciones() {
    }

    static String traducir(String mensaje, Locale locale) {
        if (mensaje != null && locale != null && "en".equals(locale.getLanguage())) {
            return INGLES.getOrDefault(mensaje, mensaje);
        }
        return mensaje;
    }
}
