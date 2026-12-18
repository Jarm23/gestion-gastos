package com.coding.crud.gestion_gastos.service;

import com.coding.crud.gestion_gastos.dto.GrupoDTO;
import com.coding.crud.gestion_gastos.dto.GrupoRequestDTO;
import com.coding.crud.gestion_gastos.exception.ApiException;
import com.coding.crud.gestion_gastos.model.Grupo;
import com.coding.crud.gestion_gastos.repository.CategoriaRepository;
import com.coding.crud.gestion_gastos.repository.GrupoRepository;
import com.coding.crud.gestion_gastos.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class GrupoServiceImpl implements GrupoService {

    private static final String NOMBRE_REPETIDO = "Ya tienes un grupo con ese nombre";

    private final GrupoRepository grupoRepository;
    private final CategoriaRepository categoriaRepository;
    private final UsuarioRepository usuarioRepository;

    public GrupoServiceImpl(GrupoRepository grupoRepository,
                            CategoriaRepository categoriaRepository,
                            UsuarioRepository usuarioRepository) {
        this.grupoRepository = grupoRepository;
        this.categoriaRepository = categoriaRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<GrupoDTO> listar(Long usuarioId) {
        return grupoRepository.findByUsuarioIdOrderByNombreAsc(usuarioId).stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional
    public GrupoDTO crear(Long usuarioId, GrupoRequestDTO request) {
        String nombre = request.getNombre().trim();
        if (grupoRepository.existsByUsuarioIdAndNombreIgnoreCase(usuarioId, nombre)) {
            throw new ApiException(HttpStatus.CONFLICT, NOMBRE_REPETIDO);
        }
        Grupo grupo = new Grupo();
        grupo.setUsuario(usuarioRepository.getReferenceById(usuarioId));
        aplicar(grupo, nombre, request.getColor());
        return toDTO(grupoRepository.save(grupo));
    }

    @Override
    @Transactional
    public GrupoDTO actualizar(Long usuarioId, Long id, GrupoRequestDTO request) {
        Grupo grupo = buscar(usuarioId, id);
        String nombre = request.getNombre().trim();
        if (grupoRepository.existsByUsuarioIdAndNombreIgnoreCaseAndIdNot(usuarioId, nombre, id)) {
            throw new ApiException(HttpStatus.CONFLICT, NOMBRE_REPETIDO);
        }
        aplicar(grupo, nombre, request.getColor());
        return toDTO(grupo);
    }

    // Las categorías del grupo no se borran: solo se quedan sin grupo
    @Override
    @Transactional
    public void eliminar(Long usuarioId, Long id) {
        Grupo grupo = buscar(usuarioId, id);
        categoriaRepository.quitarGrupo(grupo.getId());
        grupoRepository.delete(grupo);
    }

    private Grupo buscar(Long usuarioId, Long id) {
        return grupoRepository.findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Grupo no encontrado"));
    }

    private void aplicar(Grupo grupo, String nombre, String color) {
        grupo.setNombre(nombre);
        grupo.setColor(color.toLowerCase());
    }

    private GrupoDTO toDTO(Grupo g) {
        return new GrupoDTO(g.getId(), g.getNombre(), g.getColor());
    }
}
