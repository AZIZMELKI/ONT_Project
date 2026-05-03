package projetpfe.ont.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PrixSngRequestDTO {
    private Long    transmissionId;
    private Integer cout;
    private Integer duree;
}