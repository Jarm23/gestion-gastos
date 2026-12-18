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
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class GruposTests {

    @Autowired
    private MockMvc mvc;

    @Test
    void unaCategoriaSeAsignaAUnGrupoYSeQuitaAlBorrarlo() throws Exception {
        MockHttpSession sesion = nuevoUsuario();
        long grupo = crearGrupo(sesion, "Casa").andExpect(status().isCreated()).andReturnId();
        long categoria = primeraCategoria(sesion);

        asignar(sesion, categoria, grupo).andExpect(status().isOk())
                .andExpect(jsonPath("$.grupoId").value(grupo));
        mvc.perform(get("/api/v1/categorias").session(sesion))
                .andExpect(jsonPath("$[0].grupoId").value(grupo));

        mvc.perform(delete("/api/v1/grupos/" + grupo).session(sesion)).andExpect(status().isNoContent());

        // La categoría sigue existiendo, solo que ya sin grupo
        mvc.perform(get("/api/v1/categorias").session(sesion))
                .andExpect(jsonPath("$", hasSize(7)))
                .andExpect(jsonPath("$[0].grupoId").value(nullValue()));
        mvc.perform(get("/api/v1/grupos").session(sesion)).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void variasCategoriasSeMetenYSacanDeUnGrupoDeUnaVez() throws Exception {
        MockHttpSession sesion = nuevoUsuario();
        long grupo = crearGrupo(sesion, "Casa").andReturnId();
        String json = mvc.perform(get("/api/v1/categorias").session(sesion)).andReturn().getResponse().getContentAsString();
        long primera = ((Number) JsonPath.read(json, "$[0].id")).longValue();
        long segunda = ((Number) JsonPath.read(json, "$[1].id")).longValue();

        asignarVarias(sesion, "[%d,%d]".formatted(primera, segunda), String.valueOf(grupo))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(7)))
                .andExpect(jsonPath("$[0].grupoId").value(grupo))
                .andExpect(jsonPath("$[1].grupoId").value(grupo))
                .andExpect(jsonPath("$[2].grupoId").value(nullValue()));

        asignarVarias(sesion, "[%d]".formatted(primera), "null")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].grupoId").value(nullValue()))
                .andExpect(jsonPath("$[1].grupoId").value(grupo));

        asignarVarias(sesion, "[]", String.valueOf(grupo)).andExpect(status().isBadRequest());
    }

    @Test
    void noSeAsignanEnBloqueCategoriasDeOtroUsuario() throws Exception {
        MockHttpSession ana = nuevoUsuario();
        MockHttpSession otro = nuevoUsuario();
        long grupoDeOtro = crearGrupo(otro, "Casa").andReturnId();

        // Una categoría ajena en la lista hace fallar la petición entera
        asignarVarias(otro, "[%d,%d]".formatted(primeraCategoria(otro), primeraCategoria(ana)), String.valueOf(grupoDeOtro))
                .andExpect(status().isNotFound());
        mvc.perform(get("/api/v1/categorias").session(otro))
                .andExpect(jsonPath("$[0].grupoId").value(nullValue()));
    }

    private ResultActions asignarVarias(MockHttpSession sesion, String ids, String grupoId) throws Exception {
        return mvc.perform(put("/api/v1/categorias/grupo").session(sesion).contentType(MediaType.APPLICATION_JSON)
                .content("{\"categoriaIds\":%s,\"grupoId\":%s}".formatted(ids, grupoId)));
    }

    @Test
    void noSeRepitenNombresDeGrupo() throws Exception {
        MockHttpSession sesion = nuevoUsuario();
        crearGrupo(sesion, "Casa").andExpect(status().isCreated());
        crearGrupo(sesion, "casa").andExpect(status().isConflict());
    }

    @Test
    void noSePuedeUsarNiTocarElGrupoDeOtroUsuario() throws Exception {
        MockHttpSession ana = nuevoUsuario();
        MockHttpSession otro = nuevoUsuario();
        long grupoDeAna = crearGrupo(ana, "Casa").andReturnId();

        asignar(otro, primeraCategoria(otro), grupoDeAna).andExpect(status().isNotFound());
        mvc.perform(delete("/api/v1/grupos/" + grupoDeAna).session(otro)).andExpect(status().isNotFound());
        mvc.perform(get("/api/v1/grupos").session(otro)).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void sinSesionNoSeVenLosGrupos() throws Exception {
        mvc.perform(get("/api/v1/grupos")).andExpect(status().isUnauthorized());
    }

    private Resultado crearGrupo(MockHttpSession sesion, String nombre) throws Exception {
        return new Resultado(mvc.perform(post("/api/v1/grupos").session(sesion).contentType(MediaType.APPLICATION_JSON)
                .content("{\"nombre\":\"%s\",\"color\":\"#123456\"}".formatted(nombre))));
    }

    // Mantiene nombre, prioridad y color de la categoría y solo cambia su grupo
    private ResultActions asignar(MockHttpSession sesion, long categoriaId, long grupoId) throws Exception {
        String json = mvc.perform(get("/api/v1/categorias").session(sesion)).andReturn().getResponse().getContentAsString();
        String nombre = JsonPath.read(json, "$[?(@.id == %d)].nombre".formatted(categoriaId)).toString()
                .replaceAll("^\\[\"|\"]$", "");
        return mvc.perform(put("/api/v1/categorias/" + categoriaId).session(sesion).contentType(MediaType.APPLICATION_JSON)
                .content("{\"nombre\":\"%s\",\"prioridad\":1,\"color\":\"#2a78d6\",\"grupoId\":%d}"
                        .formatted(nombre, grupoId)));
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

    private record Resultado(ResultActions acciones) {
        Resultado andExpect(org.springframework.test.web.servlet.ResultMatcher matcher) throws Exception {
            acciones.andExpect(matcher);
            return this;
        }

        long andReturnId() throws Exception {
            String json = acciones.andReturn().getResponse().getContentAsString();
            return ((Number) JsonPath.read(json, "$.id")).longValue();
        }
    }
}
