// MissionRequestDTO.java
package projetpfe.ont.dto;

import lombok.Data;

@Data
public class MissionRequestDTO {
    private Long   reservationId;
    private String dateDeb;
    private String heureDeb;    // "HH:mm"
    private String dateFin;
    private String heureFin;    // "HH:mm"
    private String date;
    private Integer distance;
    private String  description;
    private String  totDate;
    private Integer cout;
    private String  departementCode;
    private Integer nbrTerm;
}