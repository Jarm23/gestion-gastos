package com.coding.crud.gestion_gastos.controller;

import com.coding.crud.gestion_gastos.dto.GrupoDTO;
import com.coding.crud.gestion_gastos.dto.GrupoRequestDTO;
import com.coding.crud.gestion_gastos.service.GrupoService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/grupos")
@CrossOrigin(originPatterns = "https://localhost:*")
public class GrupoController {

    private final GrupoService grupoService;

    public GrupoController(GrupoService grupoService) {
        this.grupoService = grupoService;
    }

    @GetMapping
    public ResponseEntity<List<GrupoDTO>> listar(HttpSession session) {
        return ResponseEntity.ok(grupoService.listar(SesionUsuario.requerirId(session)));
    }

    @PostMapping
    public ResponseEntity<GrupoDTO> crear(@Valid @RequestBody GrupoRequestDTO request, HttpSession session) {
        return new ResponseEntity<>(grupoService.crear(SesionUsuario.requerirId(session), request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<GrupoDTO> actualizar(@PathVariable Long id,
                                               @Valid @RequestBody GrupoRequestDTO request,
                                               HttpSession session) {
        return ResponseEntity.ok(grupoService.actualizar(SesionUsuario.requerirId(session), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id, HttpSession session) {
        grupoService.eliminar(SesionUsuario.requerirId(session), id);
        return ResponseEntity.noContent().build();
    }
}
