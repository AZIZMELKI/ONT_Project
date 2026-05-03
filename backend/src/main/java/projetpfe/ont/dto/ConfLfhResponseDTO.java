// ConfLfhResponseDTO.java
package projetpfe.ont.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ConfLfhResponseDTO {
    private Long          id;
    private Long          reservationId;
    private String        reservationReference;
    private String        clientNom;
    private String        clientEmail;
    private String        clientOrganisation;
    private String        dateReservation;
    private String        heureReservation;
    private String        transmissionNom;
    private String        destination;
    private Double        coutTotal;
    private String        statut;           // statut réservation
    private String        validationStatus; // EN_TRAITEMENT, TERMINEE…
    private String        sng;
    private String        serie;
    private Long          technicienId;
    private String        technicienNom;
    private String        statutConfLfh;    // EN_ATTENTE, CONFIRMEE, REFUSEE
    private LocalDateTime dateConfirmation;
    private LocalDateTime dateCreation;
}