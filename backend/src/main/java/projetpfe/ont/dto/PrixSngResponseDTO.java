package projetpfe.ont.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PrixSngResponseDTO {
    private Long    id;
    private Long    transmissionId;
    private String  transmissionNom;
    private Integer cout;
    private Integer duree;
}