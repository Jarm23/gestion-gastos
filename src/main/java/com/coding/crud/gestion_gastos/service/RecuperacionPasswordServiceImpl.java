package com.coding.crud.gestion_gastos.service;

import com.coding.crud.gestion_gastos.dto.RecuperarPasswordRequestDTO;
import com.coding.crud.gestion_gastos.dto.RestablecerPasswordRequestDTO;
import com.coding.crud.gestion_gastos.exception.AuthException;
import com.coding.crud.gestion_gastos.model.TokenRecuperacion;
import com.coding.crud.gestion_gastos.model.Usuario;
import com.coding.crud.gestion_gastos.repository.TokenRecuperacionRepository;
import com.coding.crud.gestion_gastos.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;

@Service
public class RecuperacionPasswordServiceImpl implements RecuperacionPasswordService {

    private static final Duration VALIDEZ = Duration.ofMinutes(30);
    private static final String ENLACE_INVALIDO = "El enlace no es válido o ha caducado";

    private final UsuarioRepository usuarioRepository;
    private final TokenRecuperacionRepository tokenRepository;
    private final EnvioEnlaceRecuperacion envio;
    private final String frontendUrl;
    private final SecureRandom random = new SecureRandom();
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public RecuperacionPasswordServiceImpl(UsuarioRepository usuarioRepository,
                                           TokenRecuperacionRepository tokenRepository,
                                           EnvioEnlaceRecuperacion envio,
                                           @Value("${app.frontend-url:https://localhost:5173}") String frontendUrl) {
        this.usuarioRepository = usuarioRepository;
        this.tokenRepository = tokenRepository;
        this.envio = envio;
        this.frontendUrl = frontendUrl;
    }

    @Override
    @Transactional
    public void solicitar(RecuperarPasswordRequestDTO request) {
        // Si el email no existe no se hace nada ni se avisa, para no revelar qué cuentas existen
        usuarioRepository.findByEmailIgnoreCase(request.getEmail().trim()).ifPresent(usuario -> {
            tokenRepository.invalidarPendientes(usuario.getId());

            byte[] bytes = new byte[32];
            random.nextBytes(bytes);
            String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

            TokenRecuperacion registro = new TokenRecuperacion();
            registro.setTokenHash(hash(token));
            registro.setUsuario(usuario);
            registro.setExpiraEn(Instant.now().plus(VALIDEZ));
            tokenRepository.save(registro);

            envio.enviar(usuario.getEmail(), frontendUrl + "/?token=" + token);
        });
    }

    @Override
    @Transactional
    public void restablecer(RestablecerPasswordRequestDTO request) {
        TokenRecuperacion registro = tokenRepository.findByTokenHash(hash(request.getToken()))
                .filter(t -> !t.isUsado() && t.getExpiraEn().isAfter(Instant.now()))
                .orElseThrow(() -> new AuthException(HttpStatus.BAD_REQUEST, ENLACE_INVALIDO));

        Usuario usuario = registro.getUsuario();
        usuario.setPassword(passwordEncoder.encode(request.getPassword()));
        usuarioRepository.save(usuario);
        registro.setUsado(true);
        tokenRepository.save(registro);
    }

    private static String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
