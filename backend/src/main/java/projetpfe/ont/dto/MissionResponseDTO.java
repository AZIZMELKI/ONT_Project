// MissionResponseDTO.java
package projetpfe.ont.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class MissionResponseDTO {
    private Long   id;
    private Long   reservationId;
    private String client;
    private String transmission;
    private String typeReservation;
    private String destination;
    private String sng;
    private String dateDeb;
    private String heureDeb;
    private String dateFin;
    private String heureFin;
    private String date;
    private Integer distance;
    private Long    technicienId;
    private String  technicienNom;
    private String  description;
    private String  totDate;
    private Integer cout;
    private Integer etat;
    private String  etatLabel;
    private String  departementCode;
    private Integer nbrTerm;
    private LocalDateTime dateCreation;
}