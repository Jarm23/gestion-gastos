package com.coding.crud.gestion_gastos.service;

import com.coding.crud.gestion_gastos.dto.EmpresaDTO;
import com.coding.crud.gestion_gastos.dto.EmpresaRequestDTO;
import com.coding.crud.gestion_gastos.exception.ApiException;
import com.coding.crud.gestion_gastos.model.Empresa;
import com.coding.crud.gestion_gastos.repository.EmpresaRepository;
import com.coding.crud.gestion_gastos.repository.GastoRepository;
import com.coding.crud.gestion_gastos.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class EmpresaServiceImpl implements EmpresaService {

    private static final String NOMBRE_REPETIDO = "Ya tienes una empresa con ese nombre";

    private final EmpresaRepository empresaRepository;
    private final GastoRepository gastoRepository;
    private final UsuarioRepository usuarioRepository;

    public EmpresaServiceImpl(EmpresaRepository empresaRepository,
                              GastoRepository gastoRepository,
                              UsuarioRepository usuarioRepository) {
        this.empresaRepository = empresaRepository;
        this.gastoRepository = gastoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<EmpresaDTO> listar(Long usuarioId) {
        return empresaRepository.findByUsuarioIdOrderByNombreAsc(usuarioId).stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional
    public EmpresaDTO crear(Long usuarioId, EmpresaRequestDTO request) {
        String nombre = request.getNombre().trim();
        if (empresaRepository.existsByUsuarioIdAndNombreIgnoreCase(usuarioId, nombre)) {
            throw new ApiException(HttpStatus.CONFLICT, NOMBRE_REPETIDO);
        }
        Empresa empresa = new Empresa();
        empresa.setUsuario(usuarioRepository.getReferenceById(usuarioId));
        empresa.setFechaAlta(LocalDate.now());
        aplicar(empresa, nombre, request);
        return toDTO(empresaRepository.save(empresa));
    }

    @Override
    @Transactional
    public EmpresaDTO actualizar(Long usuarioId, Long id, EmpresaRequestDTO request) {
        Empresa empresa = buscar(usuarioId, id);
        String nombre = request.getNombre().trim();
        if (empresaRepository.existsByUsuarioIdAndNombreIgnoreCaseAndIdNot(usuarioId, nombre, id)) {
            throw new ApiException(HttpStatus.CONFLICT, NOMBRE_REPETIDO);
        }
        aplicar(empresa, nombre, request);
        return toDTO(empresa);
    }

    // Una empresa con gastos no se borra: para ocultarla basta con ponerle fecha de fin
    @Override
    @Transactional
    public void eliminar(Long usuarioId, Long id) {
        Empresa empresa = buscar(usuarioId, id);
        if (gastoRepository.existsByEmpresaId(id)) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "No puedes eliminar una empresa que tiene gastos. Ponle fecha de fin para ocultarla");
        }
        empresaRepository.delete(empresa);
    }

    private Empresa buscar(Long usuarioId, Long id) {
        return empresaRepository.findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Empresa no encontrada"));
    }

    private void aplicar(Empresa empresa, String nombre, EmpresaRequestDTO request) {
        if (request.getFechaFin() != null && request.getFechaFin().isBefore(empresa.getFechaAlta())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "La fecha de fin no puede ser anterior a la fecha de alta");
        }
        empresa.setNombre(nombre);
        empresa.setCategoria(textoOpcional(request.getCategoria()));
        empresa.setDireccion(textoOpcional(request.getDireccion()));
        empresa.setFechaFin(request.getFechaFin());
    }

    private static String textoOpcional(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }

    private EmpresaDTO toDTO(Empresa e) {
        return new EmpresaDTO(e.getId(), e.getNombre(), e.getCategoria(), e.getDireccion(),
                e.getFechaAlta(), e.getFechaFin());
    }
}
