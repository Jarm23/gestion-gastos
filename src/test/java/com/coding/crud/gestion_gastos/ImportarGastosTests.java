package com.coding.crud.gestion_gastos;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.util.UUID;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class ImportarGastosTests {

    @Autowired
    private MockMvc mvc;

    @Test
    void seImportanTodosLosGastosValidos() throws Exception {
        MockHttpSession sesion = nuevoUsuario();
        long categoria = primeraCategoria(sesion);

        importar(sesion, gasto("Alquiler", "650.50", categoria, "2026-03-01"),
                gasto("Luz", "45.20", categoria, "2026-03-05"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].descripcion").value("Alquiler"));

        mvc.perform(get("/api/v1/gastos").param("anio", "2026").session(sesion))
                .andExpect(jsonPath("$", hasSize(2)));
    }

    @Test
    void siUnaCategoriaEsDeOtroUsuarioNoSeGuardaNinguno() throws Exception {
        MockHttpSession sesion = nuevoUsuario();
        long propia = primeraCategoria(sesion);
        long ajena = primeraCategoria(nuevoUsuario());

        importar(sesion, gasto("Alquiler", "650.50", propia, "2026-03-01"),
                gasto("Intruso", "10", ajena, "2026-03-02"))
                .andExpect(status().isNotFound());

        // La transacción se revierte entera: tampoco se guarda el gasto válido
        mvc.perform(get("/api/v1/gastos").param("anio", "2026").session(sesion))
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void unaListaVaciaOUnGastoInvalidoSeRechazan() throws Exception {
        MockHttpSession sesion = nuevoUsuario();
        long categoria = primeraCategoria(sesion);

        importar(sesion).andExpect(status().isBadRequest());
        importar(sesion, gasto("Negativo", "-5", categoria, "2026-03-01")).andExpect(status().isBadRequest());
        importar(sesion, gasto("Futuro", "5", categoria, "2999-01-01")).andExpect(status().isBadRequest());
    }

    @Test
    void sinSesionNoSePuedeImportar() throws Exception {
        mvc.perform(post("/api/v1/gastos/importar").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"gastos\":[" + gasto("Alquiler", "650.50", 1, "2026-03-01") + "]}"))
                .andExpect(status().isUnauthorized());
    }

    private static String gasto(String descripcion, String monto, long categoriaId, String fecha) {
        return "{\"descripcion\":\"%s\",\"monto\":%s,\"categoriaId\":%d,\"fecha\":\"%s\"}"
                .formatted(descripcion, monto, categoriaId, fecha);
    }

    private ResultActions importar(MockHttpSession sesion, String... gastos) throws Exception {
        return mvc.perform(post("/api/v1/gastos/importar").session(sesion).contentType(MediaType.APPLICATION_JSON)
                .content("{\"gastos\":[" + String.join(",", gastos) + "]}"));
    }

    private long primeraCategoria(MockHttpSession sesion) throws Exception {
        String json = mvc.perform(get("/api/v1/categorias").session(sesion)).andReturn().getResponse().getContentAsString();
        return ((Number) JsonPath.read(json, "$[0].id")).longValue();
    }

    private MockHttpSession nuevoUsuario() throws Exception {
        String email = UUID.randomUUID() + "@test.local";
        String credenciales = "\"email\":\"%s\",\"password\":\"secreto123\"".formatted(email);
        mvc.perform(post("/api/v1/auth/registro").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Test\"," + credenciales + "}"))
                .andExpect(status().isCreated());
        return (MockHttpSession) mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{" + credenciales + "}"))
                .andExpect(status().isOk())
                .andReturn().getRequest().getSession(false);
    }
}
