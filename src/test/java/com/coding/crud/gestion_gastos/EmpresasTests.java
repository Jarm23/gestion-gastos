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

import java.time.LocalDate;
import java.util.UUID;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class EmpresasTests {

    @Autowired
    private MockMvc mvc;

    @Test
    void seCreaUnaEmpresaActivaConFechaDeAlta() throws Exception {
        MockHttpSession sesion = nuevoUsuario();
        crearEmpresa(sesion, "Mi Bar")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nombre").value("Mi Bar"))
                .andExpect(jsonPath("$.categoria").value("Hostelería"))
                .andExpect(jsonPath("$.direccion").value("Calle Mayor 1"))
                .andExpect(jsonPath("$.fechaAlta").value(LocalDate.now().toString()))
                .andExpect(jsonPath("$.fechaFin").value(nullValue()));

        crearEmpresa(sesion, "mi bar").andExpect(status().isConflict());
    }

    @Test
    void losGastosDeEmpresaYPersonalesVanSeparados() throws Exception {
        MockHttpSession sesion = nuevoUsuario();
        long empresa = id(crearEmpresa(sesion, "Taller"));
        long categoria = primeraCategoria(sesion);

        crearGasto(sesion, "Personal", categoria, null).andExpect(status().isCreated())
                .andExpect(jsonPath("$.empresaId").value(nullValue()));
        crearGasto(sesion, "Herramientas", categoria, empresa).andExpect(status().isCreated())
                .andExpect(jsonPath("$.empresaId").value(empresa));

        mvc.perform(get("/api/v1/gastos").param("anio", "2026").session(sesion))
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].descripcion").value("Personal"));
        mvc.perform(get("/api/v1/gastos").param("anio", "2026").param("empresaId", String.valueOf(empresa)).session(sesion))
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].descripcion").value("Herramientas"));

        // Con gastos no se puede borrar, pero sí finalizar con fecha de fin
        mvc.perform(delete("/api/v1/empresas/" + empresa).session(sesion)).andExpect(status().isConflict());
        mvc.perform(put("/api/v1/empresas/" + empresa).session(sesion).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Taller\",\"fechaFin\":\"%s\"}".formatted(LocalDate.now())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fechaFin").value(LocalDate.now().toString()));
    }

    @Test
    void nadieUsaLaEmpresaDeOtroUsuario() throws Exception {
        MockHttpSession duenio = nuevoUsuario();
        long empresa = id(crearEmpresa(duenio, "Privada"));

        MockHttpSession otro = nuevoUsuario();
        crearGasto(otro, "Intruso", primeraCategoria(otro), empresa).andExpect(status().isNotFound());
        mvc.perform(get("/api/v1/gastos").param("anio", "2026").param("empresaId", String.valueOf(empresa)).session(otro))
                .andExpect(status().isNotFound());
        mvc.perform(get("/api/v1/empresas").session(otro)).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void losErroresSeTraducenAlIngles() throws Exception {
        MockHttpSession sesion = nuevoUsuario();
        mvc.perform(delete("/api/v1/empresas/999999").session(sesion).header("Accept-Language", "en"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.mensaje").value("Company not found"));
        mvc.perform(delete("/api/v1/empresas/999999").session(sesion))
                .andExpect(jsonPath("$.mensaje").value("Empresa no encontrada"));

        // Los errores de validación también salen del archivo del idioma pedido
        mvc.perform(post("/api/v1/empresas").session(sesion).header("Accept-Language", "en")
                        .contentType(MediaType.APPLICATION_JSON).content("{\"nombre\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensaje").value("Company name is required"));
    }

    private ResultActions crearEmpresa(MockHttpSession sesion, String nombre) throws Exception {
        return mvc.perform(post("/api/v1/empresas").session(sesion).contentType(MediaType.APPLICATION_JSON)
                .content("{\"nombre\":\"%s\",\"categoria\":\"Hostelería\",\"direccion\":\"Calle Mayor 1\"}".formatted(nombre)));
    }

    private ResultActions crearGasto(MockHttpSession sesion, String descripcion, long categoria, Long empresa) throws Exception {
        return mvc.perform(post("/api/v1/gastos").session(sesion).contentType(MediaType.APPLICATION_JSON)
                .content("{\"descripcion\":\"%s\",\"monto\":10,\"categoriaId\":%d,\"fecha\":\"2026-03-01\",\"empresaId\":%s}"
                        .formatted(descripcion, categoria, empresa)));
    }

    private long id(ResultActions resultado) throws Exception {
        return ((Number) JsonPath.read(resultado.andReturn().getResponse().getContentAsString(), "$.id")).longValue();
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
