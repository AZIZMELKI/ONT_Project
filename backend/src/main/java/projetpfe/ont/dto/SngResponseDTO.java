package projetpfe.ont.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SngResponseDTO {

    private Long idSng;
    private String sng;
    private String marque;
    private String matricule;
    private Boolean disponible;
    private String disponibiliteTexte;
    private String departementCode;
}