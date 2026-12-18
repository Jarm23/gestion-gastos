package com.coding.crud.gestion_gastos.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

import java.time.LocalDate;

/**
 * Empresa registrada por un usuario. Sus gastos se guardan en la tabla de gastos con company_id.
 * Mientras date_end sea null la empresa está activa y aparece en la página principal.
 */
@Entity
@Table(name = "company",
        uniqueConstraints = @UniqueConstraint(columnNames = {"usuario_id", "company_name"}),
        indexes = @Index(name = "idx_company_usuario", columnList = "usuario_id"))
@Data
public class Empresa {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "company_id")
    private Long id;

    @Column(name = "company_name", nullable = false, length = 100)
    private String nombre;

    // Sector o tipo de empresa (p. ej. "Hostelería", "Tecnología")
    @Column(name = "category", length = 50)
    private String categoria;

    @Column(name = "address", length = 255)
    private String direccion;

    @Column(name = "date_add", nullable = false)
    private LocalDate fechaAlta;

    // Con fecha de fin, la empresa deja de mostrarse en la página principal
    @Column(name = "date_end")
    private LocalDate fechaFin;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Usuario usuario;
}
