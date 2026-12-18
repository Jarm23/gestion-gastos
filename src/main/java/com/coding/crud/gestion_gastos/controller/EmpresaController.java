package com.coding.crud.gestion_gastos.controller;

import com.coding.crud.gestion_gastos.dto.EmpresaDTO;
import com.coding.crud.gestion_gastos.dto.EmpresaRequestDTO;
import com.coding.crud.gestion_gastos.service.EmpresaService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/empresas")
@CrossOrigin(originPatterns = "https://localhost:*")
public class EmpresaController {

    private final EmpresaService empresaService;

    public EmpresaController(EmpresaService empresaService) {
        this.empresaService = empresaService;
    }

    @GetMapping
    public ResponseEntity<List<EmpresaDTO>> listar(HttpSession session) {
        return ResponseEntity.ok(empresaService.listar(SesionUsuario.requerirId(session)));
    }

    @PostMapping
    public ResponseEntity<EmpresaDTO> crear(@Valid @RequestBody EmpresaRequestDTO request, HttpSession session) {
        return new ResponseEntity<>(empresaService.crear(SesionUsuario.requerirId(session), request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<EmpresaDTO> actualizar(@PathVariable Long id,
                                                 @Valid @RequestBody EmpresaRequestDTO request,
                                                 HttpSession session) {
        return ResponseEntity.ok(empresaService.actualizar(SesionUsuario.requerirId(session), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id, HttpSession session) {
        empresaService.eliminar(SesionUsuario.requerirId(session), id);
        return ResponseEntity.noContent().build();
    }
}
