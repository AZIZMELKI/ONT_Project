package projetpfe.ont.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class AffectationRequestDTO {
    private Long reservationId;
    private Long technicienId;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private String materielUtilise;
    private String remarques;
}