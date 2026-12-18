package com.coding.crud.gestion_gastos;

import org.junit.jupiter.api.Test;

import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.Properties;
import java.util.Set;
import java.util.TreeSet;

import static org.assertj.core.api.Assertions.assertThat;

/** Los dos archivos de idioma deben tener exactamente las mismas claves, sin textos vacíos. */
class IdiomasTests {

    @Test
    void espanolEInglesTienenLasMismasClaves() throws Exception {
        Properties es = cargar("i18n/messages_es.properties");
        Properties en = cargar("i18n/messages_en.properties");

        Set<String> soloEnEspanol = new TreeSet<>(es.stringPropertyNames());
        soloEnEspanol.removeAll(en.stringPropertyNames());
        Set<String> soloEnIngles = new TreeSet<>(en.stringPropertyNames());
        soloEnIngles.removeAll(es.stringPropertyNames());

        assertThat(soloEnEspanol).as("claves que faltan en messages_en.properties").isEmpty();
        assertThat(soloEnIngles).as("claves que faltan en messages_es.properties").isEmpty();
        assertThat(es.stringPropertyNames()).allSatisfy(clave -> {
            assertThat(es.getProperty(clave)).as("es: " + clave).isNotBlank();
            assertThat(en.getProperty(clave)).as("en: " + clave).isNotBlank();
        });
    }

    private Properties cargar(String ruta) throws Exception {
        Properties propiedades = new Properties();
        try (InputStream in = getClass().getClassLoader().getResourceAsStream(ruta)) {
            assertThat(in).as(ruta).isNotNull();
            propiedades.load(new InputStreamReader(in, StandardCharsets.UTF_8));
        }
        return propiedades;
    }
}
