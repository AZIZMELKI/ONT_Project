// ConfLfhRequestDTO.java
package projetpfe.ont.dto;

import lombok.Data;

@Data
public class ConfLfhRequestDTO {
    private Long   reservationId;
    private String sng;
    private String serie;
    private Long   technicienId;
}