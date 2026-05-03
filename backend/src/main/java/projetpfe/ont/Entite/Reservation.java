package projetpfe.ont.Entite;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;

@Entity
@Table(name = "reservations")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Reservation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String reference;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnore
    private User user;

    @Column(nullable = false)
    private LocalDate dateReservation;

    @Column(nullable = false)
    private LocalTime heureReservation;

    // ✅ Lien vers la Transmission (remplace serviceType statique)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "transmission_id")
    private Transmission transmission;

    @Column(nullable = false)
    private Double dureeHeures;

    @Column(nullable = false)
    private String destination;

    @Column(nullable = false)
    private Double coutTotal;

    @Column(nullable = false)
    private Double tarifHoraire;

    @Enumerated(EnumType.STRING)
    private StatutReservation statut;

    @Enumerated(EnumType.STRING)
    private ValidationStatus validationStatus;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "valide_par_id")
    private User validePar;

    @Column(name = "date_validation")
    private LocalDateTime dateValidation;

    private String commentaireValidation;

    @OneToOne(mappedBy = "reservation", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Mission mission;

    private String notes;

    @Column(name = "date_creation")
    private LocalDateTime dateCreation;

    @Column(name = "date_modification")
    private LocalDateTime dateModification;

    @PrePersist
    protected void onCreate() {
        dateCreation     = LocalDateTime.now();
        dateModification = LocalDateTime.now();
        if (statut == null)           statut           = StatutReservation.EN_ATTENTE;
        if (validationStatus == null) validationStatus = ValidationStatus.ATTENTE_DAC;
        this.reference = "RES-" + LocalDate.now().toString().replace("-", "")
                + "-" + (System.currentTimeMillis() % 10000);
    }

    @PreUpdate
    protected void onUpdate() {
        dateModification = LocalDateTime.now();
    }

    // ── Enums ─────────────────────────────────────────────
    public enum StatutReservation {
        EN_ATTENTE, VALIDEE, REFUSEE, ANNULEE
    }

    public enum ValidationStatus {
        ATTENTE_DAC, VALIDEE_DAC, REFUSEE_DAC, EN_TRAITEMENT, TERMINEE
    }
}