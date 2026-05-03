package projetpfe.ont.Entite;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "prix_sng")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PrixSng {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    // ✅ CORRIGER : Le nom de la colonne doit correspondre à la base de données
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "transmission_id", nullable = false)  // ← transmission_id au lieu de transmission
    private Transmission transmission;

    @Column(name = "cout", nullable = false)
    private Integer cout;

    @Column(name = "duree", nullable = false)
    private Integer duree;
}