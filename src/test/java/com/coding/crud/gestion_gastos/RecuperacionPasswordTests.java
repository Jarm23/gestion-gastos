package com.coding.crud.gestion_gastos;

import com.coding.crud.gestion_gastos.service.EnvioEnlaceRecuperacion;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.util.UUID;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class RecuperacionPasswordTests {

    @Autowired
    private MockMvc mvc;

    // Sustituye el envío real para poder leer el enlace generado
    @MockitoBean
    private EnvioEnlaceRecuperacion envio;

    @Test
    void conElEnlaceSeCambiaLaContrasenaUnaSolaVez() throws Exception {
        String email = registrar();
        String token = pedirEnlace(email);

        restablecer(token, "nueva456").andExpect(status().isNoContent());

        login(email, "secreto123").andExpect(status().isUnauthorized());
        login(email, "nueva456").andExpect(status().isOk());
        // El mismo enlace no se puede reutilizar
        restablecer(token, "otra789").andExpect(status().isBadRequest());
    }

    @Test
    void pedirUnEnlaceNuevoAnulaElAnterior() throws Exception {
        String email = registrar();
        String primero = pedirEnlace(email);
        String segundo = pedirEnlace(email);

        restablecer(primero, "nueva456").andExpect(status().isBadRequest());
        restablecer(segundo, "nueva456").andExpect(status().isNoContent());
    }

    @Test
    void unEmailSinCuentaRespondeIgualYNoEnviaNada() throws Exception {
        solicitar("nadie-" + UUID.randomUUID() + "@test.local").andExpect(status().isNoContent());
        verify(envio, never()).enviar(anyString(), anyString());
    }

    @Test
    void unTokenInventadoOUnaContrasenaCortaSeRechazan() throws Exception {
        restablecer("token-inventado", "nueva456").andExpect(status().isBadRequest());
        restablecer(pedirEnlace(registrar()), "123").andExpect(status().isBadRequest());
    }

    private String registrar() throws Exception {
        String email = UUID.randomUUID() + "@test.local";
        mvc.perform(post("/api/v1/auth/registro").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Test\",\"email\":\"%s\",\"password\":\"secreto123\"}".formatted(email)))
                .andExpect(status().isCreated());
        return email;
    }

    private String pedirEnlace(String email) throws Exception {
        solicitar(email).andExpect(status().isNoContent());
        ArgumentCaptor<String> enlace = ArgumentCaptor.forClass(String.class);
        verify(envio, org.mockito.Mockito.atLeastOnce()).enviar(eq(email), enlace.capture());
        String ultimo = enlace.getValue();
        return ultimo.substring(ultimo.indexOf("token=") + "token=".length());
    }

    private ResultActions solicitar(String email) throws Exception {
        return mvc.perform(post("/api/v1/auth/recuperar").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"%s\"}".formatted(email)));
    }

    private ResultActions restablecer(String token, String password) throws Exception {
        return mvc.perform(post("/api/v1/auth/restablecer").contentType(MediaType.APPLICATION_JSON)
                .content("{\"token\":\"%s\",\"password\":\"%s\"}".formatted(token, password)));
    }

    private ResultActions login(String email, String password) throws Exception {
        return mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, password)));
    }
}
