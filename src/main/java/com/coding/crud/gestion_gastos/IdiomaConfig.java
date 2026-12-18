package com.coding.crud.gestion_gastos;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.LocaleResolver;
import org.springframework.web.servlet.i18n.AcceptHeaderLocaleResolver;

import java.util.List;
import java.util.Locale;

/** Idioma de los mensajes de error: el que pide el frontend en Accept-Language (es o en); español si no pide ninguno. */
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
}
