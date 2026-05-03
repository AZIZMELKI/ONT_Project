package projetpfe.ont.dto;

import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;

@Data
public class ReservationResponseDTO {
    private Long          id;
    private String        reference;
    private LocalDate     dateReservation;
    private LocalTime     heureReservation;
    private Long          transmissionId;
    private String        transmissionNom;   // ✅ nom lisible
    private Double        dureeHeures;
    private String        destination;
    private Double        coutTotal;
    private Double        tarifHoraire;
    private String        statut;
    private String        validationStatus;
    private LocalDateTime dateCreation;
    private Long          clientId;
    private String        clientNom;
    private String        clientOrganisation;
    private String        notes;
}