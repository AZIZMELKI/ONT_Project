package projetpfe.ont.Entite;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "sng")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Sng {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_sng")
    private Long idSng;

    @Column(name = "sng", nullable = false, length = 50)
    private String sng;

    @Column(name = "marque", nullable = false, length = 50)
    private String marque;

    @Column(name = "matricule", nullable = false, length = 50)
    private String matricule;

    @Column(name = "disponibilite")
    private Boolean disponible = true;

    @Column(name = "departement_code", nullable = false, length = 20)
    private String departementCode;
}