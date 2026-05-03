package projetpfe.ont.Entite;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "conf_lfh")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ConfLfh {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Lien vers la réservation (id_b dans l'ancienne table)
    @JsonIgnore
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_b", nullable = false)
    private Reservation reservation;

    @Column(nullable = false)
    private String sng;

    @Column(nullable = false)
    private String serie;

    // Un seul technicien affecté
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "technicien_id")
    private Technicien technicien;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutConfLfh statut = StatutConfLfh.EN_ATTENTE;

    @Column(name = "date_confirmation")
    private LocalDateTime dateConfirmation;

    @Column(name = "date_creation")
    private LocalDateTime dateCreation;

    @PrePersist
    protected void onCreate() {
        dateCreation = LocalDateTime.now();
        if (statut == null) statut = StatutConfLfh.EN_ATTENTE;
    }

    public enum StatutConfLfh {
        EN_ATTENTE, CONFIRMEE, REFUSEE
    }
}