package com.coding.crud.gestion_gastos;

import org.springframework.context.MessageSource;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.support.ResourceBundleMessageSource;
import org.springframework.web.servlet.LocaleResolver;
import org.springframework.web.servlet.i18n.AcceptHeaderLocaleResolver;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;

/**
 * Idioma de los mensajes: el que pide el frontend en Accept-Language (es o en); español si no pide ninguno.
 * Los textos están en src/main/resources/i18n/messages_es.properties y messages_en.properties,
 * los mismos archivos de los que el frontend saca sus textos de pantalla.
 */
@Configuration
public class IdiomaConfig {

    private static final Locale ESPANOL = Locale.of("es");

    @Bean
    public LocaleResolver localeResolver() {
        AcceptHeaderLocaleResolver resolver = new AcceptHeaderLocaleResolver();
        resolver.setSupportedLocales(List.of(ESPANOL, Locale.ENGLISH));
        resolver.setDefaultLocale(ESPANOL);
        return resolver;
    }

    @Bean
    public MessageSource messageSource() {
        ResourceBundleMessageSource mensajes = new ResourceBundleMessageSource();
        mensajes.setBasename("i18n/messages");
        mensajes.setDefaultEncoding(StandardCharsets.UTF_8.name());
        // Sin archivo para el idioma pedido se usa el español, nunca el idioma del sistema
        mensajes.setFallbackToSystemLocale(false);
        mensajes.setDefaultLocale(ESPANOL);
        return mensajes;
    }
}
