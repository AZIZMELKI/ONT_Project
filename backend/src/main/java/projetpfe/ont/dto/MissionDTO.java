package projetpfe.ont.dto;

import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class MissionDTO {
    private Long id;
    private String codeMission;
    private Long reservationId;
    private String reservationReference;
    private Long technicienId;
    private String technicienNom;
    private Long laboFhId;
    private String laboFhNom;
    private String statut;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private LocalDateTime dateAffectation;
    private String materielUtilise;
    private String rapportMission;
    private String remarques;

    // Infos client
    private String clientNom;
    private String clientOrganisation;
    private String destination;
    private String serviceType;
}