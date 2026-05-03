package projetpfe.ont.dto;

import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class ReservationRequestDTO {
    private LocalDate dateReservation;
    private LocalTime heureReservation;
    private Long      transmissionId;   // ✅ ID transmission (plus serviceType string)
    private Double    dureeHeures;
    private String    destination;
    private String    notes;
}