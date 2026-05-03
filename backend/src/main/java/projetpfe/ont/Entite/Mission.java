package projetpfe.ont.Entite;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;

@Entity
@Table(name = "mission")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Mission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Lien vers la réservation (id_b)
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_b", unique = true)
    private Reservation reservation;

    @Column(nullable = false)
    private String client;

    @Column(nullable = false)
    private String transmission;

    @Column(name = "type_reservation", nullable = false)
    private String typeReservation;

    @Column(nullable = false)
    private String destination;

    @Column(nullable = false)
    private String sng;

    @Column(name = "date_deb", nullable = false)
    private String dateDeb;

    @Column(name = "heure_deb", nullable = false)
    private LocalTime heureDeb;

    @Column(name = "date_fin", nullable = false)
    private String dateFin;

    @Column(name = "heure_fin", nullable = false)
    private LocalTime heureFin;

    @Column(name = "date", nullable = false)
    private String date;

    @Column(nullable = false)
    private Integer distance;

    // Lien vers le technicien principal
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "technicien_id")
    private Technicien technicien;

    @Column(nullable = false)
    private String description;

    @Column(name = "tot_date")
    private String totDate;

    @Column(nullable = false)
    private Integer cout;

    // 0=en cours, 1=terminée, 2=annulée
    @Column(nullable = false)
    private Integer etat = 0;

    @Column(name = "departement_code")
    private String departementCode;

    @Column(name = "nbr_term")
    private Integer nbrTerm;

    @Column(name = "date_creation")
    private LocalDateTime dateCreation;

    @PrePersist
    protected void onCreate() {
        dateCreation = LocalDateTime.now();
        if (etat == null) etat = 0;
    }
}