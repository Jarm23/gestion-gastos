package com.coding.crud.gestion_gastos.repository;

import com.coding.crud.gestion_gastos.model.TokenRecuperacion;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TokenRecuperacionRepository extends JpaRepository<TokenRecuperacion, Long> {

    @EntityGraph(attributePaths = "usuario")
    Optional<TokenRecuperacion> findByTokenHash(String tokenHash);

    // Al pedir un enlace nuevo, los anteriores del mismo usuario dejan de valer
    @Modifying
    @Query("update TokenRecuperacion t set t.usado = true where t.usuario.id = :usuarioId and t.usado = false")
    void invalidarPendientes(Long usuarioId);
}
